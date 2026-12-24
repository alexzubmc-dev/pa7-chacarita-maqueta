// Pruebas del motor y capturas de la interfaz. Uso: RuedaTests [carpeta para las imágenes y el audio]
#include "PluginEditor.h"
#include <iostream>

using namespace rueda;

static int failures = 0;
static void check (bool ok, const juce::String& what)
{
    std::cout << (ok ? "  ok    " : "  FALLA ") << what << std::endl;
    failures += ok ? 0 : 1;
}

/** Host simulado: avanza la posición, y puede redondearla o hacer loop como un DAW real. */
struct FakeHost final : juce::AudioPlayHead
{
    double ppq = 0.0, bpm = 174.0, grid = 0.0;
    bool playing = true;
    juce::Optional<PositionInfo> getPosition() const override
    {
        PositionInfo info;
        info.setBpm (bpm);
        info.setPpqPosition (grid > 0.0 ? std::floor (ppq / grid) * grid : ppq);
        info.setIsPlaying (playing);
        return info;
    }
};

struct Note { double sample; int note; float velocity; };
struct Run { std::vector<Note> on; int offs = 0; juce::AudioBuffer<float> audio; };

static Run render (RuedaProcessor& p, FakeHost& host, double rate, int block, double seconds, double loopLength = 0.0, bool randomBlocks = false)
{
    Run run;
    const int total = (int) (rate * seconds);
    run.audio.setSize (2, total);
    p.setPlayHead (&host);
    p.setRateAndBufferSizeDetails (rate, block);
    p.prepareToPlay (rate, block);
    juce::Random random (7);
    for (int pos = 0; pos < total;)
    {
        const int n = juce::jmin (total - pos, randomBlocks ? 1 + random.nextInt (block) : block);
        juce::AudioBuffer<float> buffer (2, n);
        juce::MidiBuffer midi;
        p.processBlock (buffer, midi);
        for (int ch = 0; ch < 2; ++ch)
            run.audio.copyFrom (ch, pos, buffer, ch, 0, n);
        int lastOffset = 0;
        for (const auto m : midi)
        {
            if (m.samplePosition < lastOffset || m.samplePosition >= n) check (false, "MIDI fuera de orden o de bloque");
            lastOffset = m.samplePosition;
            if (m.getMessage().isNoteOn()) run.on.push_back ({ (double) (pos + m.samplePosition), m.getMessage().getNoteNumber(), m.getMessage().getFloatVelocity() });
            if (m.getMessage().isNoteOff()) ++run.offs;
        }
        pos += n;
        if (host.playing)
            host.ppq += n * host.bpm / (60.0 * rate);
        if (loopLength > 0.0)
            while (host.ppq >= loopLength)
                host.ppq -= loopLength;
    }
    return run;
}

static double worstTimingError (const Run& run, double rate, double bpm, int note, std::vector<int> steps)
{
    double worst = 0.0;
    size_t i = 0;
    for (const auto& n : run.on)
    {
        if (n.note != note) continue;
        const double bar = std::floor ((double) i / (double) steps.size());
        const double expected = (bar * 4.0 + steps[i % steps.size()] * 0.25) * 60.0 * rate / bpm;
        worst = juce::jmax (worst, std::abs (n.sample - expected));
        ++i;
    }
    return worst;
}

static int count (const Run& run, int note)
{
    return (int) std::count_if (run.on.begin(), run.on.end(), [note] (const Note& n) { return n.note == note; });
}

static void set (RuedaProcessor& p, const juce::String& id, float value)
{
    auto* param = p.params.getParameter (id);
    param->setValueNotifyingHost (param->convertTo0to1 (value));
}

static void saveWav (const juce::File& file, const juce::AudioBuffer<float>& audio, double rate)
{
    file.deleteFile();
    juce::WavAudioFormat format;
    std::unique_ptr<juce::AudioFormatWriter> writer (format.createWriterFor (new juce::FileOutputStream (file), rate, 2, 24, {}, 0));
    writer->writeFromAudioSampleBuffer (audio, 0, audio.getNumSamples());
}

static void savePng (const juce::File& file, juce::Component& c, float scale)
{
    file.deleteFile();
    juce::FileOutputStream out (file);
    juce::PNGImageFormat().writeImageToStream (c.createComponentSnapshot (c.getLocalBounds(), true, scale), out);
}

int main (int argc, char** argv)
{
    juce::ScopedJuceInitialiser_GUI gui;
    const auto folder = argc > 1 ? juce::File::getCurrentWorkingDirectory().getChildFile (juce::String::fromUTF8 (argv[1])) : juce::File();
    const double bar174 = 4.0 * 60.0 / 174.0;

    std::cout << "Posiciones del video" << std::endl;
    {
        RuedaProcessor p;
        const std::array<juce::String, numTracks> expected { "1.0 3.3", "2.0 4.0", "1.0 1.3 2.0 2.3 3.0 3.3 4.0 4.3", "2.4 3.2" };
        for (int t = 0; t < numTracks; ++t)
        {
            juce::StringArray list;
            for (int s = 0; s < numSteps; ++s)
                if (p.getStep (t, s) > 0.0f) list.add (stepLabel (s));
            check (list.joinIntoString (" ") == expected[(size_t) t], juce::String (tracks[(size_t) t].name) + ": " + list.joinIntoString (" "));
        }
        check (p.getStep (hat, 0) > p.getStep (hat, 2), "hat mas fuerte en el pulso");
    }

    std::cout << "Tiempo (8 compases a 174 BPM)" << std::endl;
    struct Case { const char* name; double rate; int block; double loop; double grid; bool random; };
    for (const auto& c : { Case { "44100/512", 44100, 512, 0, 0, false }, Case { "48000/64", 48000, 64, 0, 0, false },
                           Case { "96000/2048 loop 1 compas", 96000, 2048, 4.0, 0, false }, Case { "44100 bloques al azar, loop", 44100, 700, 4.0, 0, true },
                           Case { "posicion redondeada a 1/96", 44100, 256, 4.0, 1.0 / 96.0, true }, Case { "bloques de 1 sample", 44100, 1, 4.0, 0, false } })
    {
        RuedaProcessor p;
        FakeHost host;
        host.grid = c.grid;
        const auto run = render (p, host, c.rate, c.block, bar174 * 8.0 - 0.01, c.loop, c.random);
        const double error = juce::jmax (worstTimingError (run, c.rate, 174, 36, { 0, 10 }), worstTimingError (run, c.rate, 174, 42, { 0, 2, 4, 6, 8, 10, 12, 14 }),
                                         worstTimingError (run, c.rate, 174, 38, { 4, 7, 9, 12 }));
        const double allowed = c.grid > 0.0 ? c.grid * 60.0 / 174.0 * c.rate + 2.0 : 1.5;
        check (count (run, 36) == 16 && count (run, 42) == 64 && count (run, 38) == 32,
               juce::String (c.name) + ": " + juce::String (count (run, 36)) + " kicks, " + juce::String (count (run, 42)) + " hats, " + juce::String (count (run, 38)) + " snares+ghosts");
        check (error <= allowed, juce::String (c.name) + ": error maximo " + juce::String (error, 2) + " samples");
        check ((int) run.on.size() - run.offs <= 2, juce::String (c.name) + ": note offs emparejados");
    }

    std::cout << "Controles" << std::endl;
    {
        RuedaProcessor p;
        FakeHost host;
        set (p, "run", 0.0f);
        auto run = render (p, host, 48000, 256, bar174);
        check (run.on.empty() && run.audio.getMagnitude (0, run.audio.getNumSamples()) < 1.0e-9f, "secuenciador apagado = silencio");
        set (p, "run", 1.0f);

        host.ppq = 0.0; set (p, "kick_mute", 1.0f);
        run = render (p, host, 48000, 256, bar174 - 0.01);
        check (count (run, 36) == 0 && count (run, 42) == 8, "mute saca solo el kick");
        set (p, "kick_mute", 0.0f); set (p, "hat_solo", 1.0f); host.ppq = 0.0;
        run = render (p, host, 48000, 256, bar174 - 0.01);
        check (count (run, 42) == 8 && run.on.size() == 8, "solo deja solo el hat");
        set (p, "hat_solo", 0.0f);

        host.ppq = 0.0; set (p, "midi", 0.0f);
        run = render (p, host, 48000, 256, bar174 - 0.01);
        check (run.on.empty() && run.audio.getMagnitude (0, run.audio.getNumSamples()) > 0.3f, "salida MIDI apagada: suena pero no manda notas");
        set (p, "midi", 1.0f); set (p, "sound", 0.0f); host.ppq = 0.0;
        run = render (p, host, 48000, 256, bar174 - 0.01);
        check (run.on.size() == 14 && run.audio.getMagnitude (0, run.audio.getNumSamples()) < 1.0e-9f, "sonido apagado: manda notas en silencio");
        set (p, "sound", 1.0f);

        host.playing = false;
        run = render (p, host, 48000, 256, 0.5);
        check (run.on.empty(), "host detenido = silencio");
        p.previewing = true;
        run = render (p, host, 48000, 256, bar174 * 2.0 - 0.01);
        check (count (run, 36) == 4, "PROBAR suena con el host detenido");
        p.previewing = false;

        // Nota entrante: el .mid exportado puede tocar este mismo plugin.
        p.prepareToPlay (48000, 4800); // corta la cola del golpe anterior
        juce::AudioBuffer<float> buffer (2, 4800);
        juce::MidiBuffer midi;
        midi.addEvent (juce::MidiMessage::noteOn (1, 36, 1.0f), 1000);
        p.processBlock (buffer, midi);
        check (buffer.getMagnitude (0, 1000) < 1.0e-9f && buffer.getMagnitude (1000, 3000) > 0.3f, "una nota MIDI entrante toca el kick en su sample exacto");
        check (midi.isEmpty(), "las notas entrantes no se reenvian");
    }

    std::cout << "Guardar y abrir" << std::endl;
    {
        RuedaProcessor a, b;
        a.loadPreset (4);
        a.setStep (kick, 3, 0.42f);
        set (a, "snare_tune", -5.0f);
        a.selectedTab = 2;
        juce::MemoryBlock state;
        a.getStateInformation (state);
        b.setStateInformation (state.getData(), (int) state.getSize());
        bool same = b.getPresetIndex() == 4 && b.selectedTab == 2 && std::abs (b.params.getRawParameterValue ("snare_tune")->load() + 5.0f) < 0.06f
                    && std::abs (b.params.getRawParameterValue ("swing")->load() - 0.45f) < 0.001f;
        for (int t = 0; t < numTracks; ++t)
            for (int s = 0; s < numSteps; ++s)
                same = same && std::abs (a.getStep (t, s) - b.getStep (t, s)) < 0.002f;
        check (same, "el proyecto recupera patron, ritmo, perillas y pestana");
        b.setStateInformation ("basura", 6);
        check (b.getPresetIndex() == 4, "ignora un estado corrupto");
    }

    std::cout << "Archivo .mid" << std::endl;
    {
        RuedaProcessor p;
        juce::MemoryOutputStream out;
        p.createMidiFile (4).writeTo (out);
        juce::MemoryInputStream in (out.getData(), out.getDataSize(), false);
        juce::MidiFile file;
        check (file.readFrom (in), "se puede volver a leer");
        int ons = 0; double lastTime = 0.0, bpm = 0.0;
        for (const auto* e : *file.getTrack (0))
        {
            ons += e->message.isNoteOn() ? 1 : 0;
            lastTime = juce::jmax (lastTime, e->message.getTimeStamp());
            if (e->message.isTempoMetaEvent()) bpm = 60.0 / e->message.getTempoSecondsPerQuarterNote();
        }
        check (ons == 56 && std::abs (lastTime - 16.0 * 960.0) < 1.0, "4 compases, " + juce::String (ons) + " notas");
        check (std::abs (bpm - 174.0) < 0.01, "tempo " + juce::String (bpm, 2));
        if (folder != juce::File()) folder.getChildFile ("dnb.mid").replaceWithData (out.getData(), out.getDataSize());
    }

    std::cout << "Audio" << std::endl;
    for (const double rate : { 44100.0, 96000.0 })
    {
        RuedaProcessor p;
        FakeHost host;
        const auto run = render (p, host, rate, 512, bar174 * 4.0);
        const float peak = run.audio.getMagnitude (0, run.audio.getNumSamples());
        bool finite = true; double sum = 0.0;
        for (int i = 0; i < run.audio.getNumSamples(); ++i) { const float x = run.audio.getSample (0, i); finite = finite && std::isfinite (x); sum += x; }
        check (finite && peak > 0.5f && peak < 0.9f, juce::String (rate, 0) + " Hz: pico " + juce::String (juce::Decibels::gainToDecibels (peak), 1) + " dBFS, rms "
               + juce::String (juce::Decibels::gainToDecibels (run.audio.getRMSLevel (0, 0, run.audio.getNumSamples())), 1) + " dB");
        check (std::abs (sum / run.audio.getNumSamples()) < 0.01, "sin desplazamiento DC");
        if (folder != juce::File() && rate < 50000.0)
        {
            saveWav (folder.getChildFile ("dnb.wav"), run.audio, rate);
            for (int t = 0; t < numTracks; ++t)
            {
                RuedaProcessor solo; FakeHost h;
                set (solo, solo.paramId (t, "solo"), 1.0f);
                const auto one = render (solo, h, rate, 512, bar174);
                std::cout << "        " << tracks[(size_t) t].name << " pico " << juce::Decibels::gainToDecibels (one.audio.getMagnitude (0, one.audio.getNumSamples())) << " dB" << std::endl;
                saveWav (folder.getChildFile (juce::String (tracks[(size_t) t].id) + ".wav"), one.audio, rate);
            }
        }
    }

    if (folder != juce::File())
    {
        for (const int tab : { (int) numTracks, (int) hat, (int) kick })
        {
            RuedaProcessor p;
            FakeHost host;
            p.selectedTab = tab;
            render (p, host, 44100, 441, bar174 * (12.4 / 16.0));
            std::unique_ptr<juce::AudioProcessorEditor> editor (p.createEditor());
            savePng (folder.getChildFile ("ui-" + juce::String (tab) + ".png"), *editor, 2.0f);
        }
        RuedaProcessor p;
        std::unique_ptr<juce::AudioProcessorEditor> editor (p.createEditor());
        const auto start = juce::Time::getMillisecondCounterHiRes();
        for (int i = 0; i < 30; ++i) editor->createComponentSnapshot (editor->getLocalBounds(), true, 1.0f);
        std::cout << "Dibujar toda la ventana: " << (juce::Time::getMillisecondCounterHiRes() - start) / 30.0 << " ms" << std::endl;
    }

    std::cout << (failures == 0 ? "TODO OK" : juce::String (failures) + " FALLAS") << std::endl;
    return failures == 0 ? 0 : 1;
}
