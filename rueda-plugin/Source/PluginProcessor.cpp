#include "PluginProcessor.h"
#include "PluginEditor.h"

using namespace rueda;

juce::AudioProcessorValueTreeState::ParameterLayout RuedaProcessor::createLayout()
{
    using namespace juce;
    AudioProcessorValueTreeState::ParameterLayout layout;
    const auto percent = AudioParameterFloatAttributes().withStringFromValueFunction (
        [] (float v, int) { return String (roundToInt (v * 100.0f)) + "%"; });
    const auto semis = AudioParameterFloatAttributes().withStringFromValueFunction (
        [] (float v, int) { return (v > 0.0f ? "+" : "") + String (v, 1) + " st"; });
    const auto decibels = AudioParameterFloatAttributes().withStringFromValueFunction (
        [] (float v, int) { return String (v, 1) + " dB"; });

    layout.add (std::make_unique<AudioParameterBool> (ParameterID { "run", 1 }, "Secuenciador", true));
    layout.add (std::make_unique<AudioParameterBool> (ParameterID { "sound", 1 }, "Sonido interno", true));
    layout.add (std::make_unique<AudioParameterBool> (ParameterID { "midi", 1 }, "Salida MIDI", true));
    layout.add (std::make_unique<AudioParameterFloat> (ParameterID { "swing", 1 }, "Swing", NormalisableRange<float> (0.0f, 1.0f), 0.0f, percent));
    layout.add (std::make_unique<AudioParameterFloat> (ParameterID { "master", 1 }, "Volumen", NormalisableRange<float> (-36.0f, 6.0f, 0.1f, 2.0f), 0.0f, decibels));

    StringArray keys;
    for (int i = 0; i < 12; ++i)
        keys.add (noteName (i));
    const auto steps = AudioParameterFloatAttributes().withStringFromValueFunction (
        [] (float v, int) { return String (v, 1) + " pasos"; });
    // Apagados por defecto: los proyectos guardados con la versión anterior suenan igual.
    layout.add (std::make_unique<AudioParameterBool> (ParameterID { "chords", 1 }, "Acordes", false));
    layout.add (std::make_unique<AudioParameterBool> (ParameterID { "mirror", 1 }, "Espejo", false));
    layout.add (std::make_unique<AudioParameterChoice> (ParameterID { "mirror_axis", 1 }, "Eje del espejo", StringArray { "Cada acorde", "Tonalidad" }, 0));
    layout.add (std::make_unique<AudioParameterChoice> (ParameterID { "key", 1 }, "Tonalidad", keys, 0));
    layout.add (std::make_unique<AudioParameterFloat> (ParameterID { "chord_level", 1 }, "Acordes nivel", NormalisableRange<float> (0.0f, 1.25f), 1.0f, percent));
    layout.add (std::make_unique<AudioParameterInt> (ParameterID { "chord_octave", 1 }, "Acordes octava", -1, 2, 0));
    layout.add (std::make_unique<AudioParameterFloat> (ParameterID { "chord_gate", 1 }, "Acordes largo", NormalisableRange<float> (0.5f, 16.0f, 0.5f, 0.5f), 3.0f, steps));
    layout.add (std::make_unique<AudioParameterFloat> (ParameterID { "chord_bright", 1 }, "Acordes brillo", NormalisableRange<float> (0.0f, 1.0f), 0.5f, percent));
    layout.add (std::make_unique<AudioParameterChoice> (ParameterID { "midi_part", 1 }, utf8 ("Qué manda por MIDI"), StringArray { "Todo", "Ritmo", "Acordes" }, 0));

    for (const auto& t : tracks)
    {
        const String id (t.id), name (t.name);
        layout.add (std::make_unique<AudioParameterFloat> (ParameterID { id + "_level", 1 }, name + " nivel", NormalisableRange<float> (0.0f, 1.25f), 1.0f, percent));
        layout.add (std::make_unique<AudioParameterFloat> (ParameterID { id + "_tune", 1 }, name + " tono", NormalisableRange<float> (-12.0f, 12.0f, 0.1f), 0.0f, semis));
        layout.add (std::make_unique<AudioParameterFloat> (ParameterID { id + "_decay", 1 }, name + utf8 (" duración"), NormalisableRange<float> (0.3f, 3.0f, 0.0f, 0.52f), 1.0f, percent));
        layout.add (std::make_unique<AudioParameterInt> (ParameterID { id + "_note", 1 }, name + " nota MIDI", 0, 127, t.midiNote,
            AudioParameterIntAttributes().withStringFromValueFunction ([] (int v, int) // FL Studio llama C5 al do central
                { return String (v) + " (" + MidiMessage::getMidiNoteName (v, true, true, 5) + ")"; })));
        layout.add (std::make_unique<AudioParameterBool> (ParameterID { id + "_mute", 1 }, name + " mute", false));
        layout.add (std::make_unique<AudioParameterBool> (ParameterID { id + "_solo", 1 }, name + " solo", false));
    }
    return layout;
}

RuedaProcessor::RuedaProcessor()
    : AudioProcessor (BusesProperties().withOutput ("Salida", juce::AudioChannelSet::stereo(), true)),
      params (*this, nullptr, "RUEDA", createLayout())
{
    for (int t = 0; t < numTracks; ++t)
    {
        const auto get = [this, t] (const char* name) { return params.getRawParameterValue (paramId (t, name)); };
        trackParams[(size_t) t] = { get ("level"), get ("tune"), get ("decay"), get ("note"), get ("mute"), get ("solo") };
        for (int s = 0; s < numSteps; ++s)
            pattern[(size_t) t][(size_t) s].store (presetVelocity (presets()[0], t, s));
    }
    for (int c = 0; c < numChords; ++c)
        chords[(size_t) c].store (progressions()[0].chords[(size_t) c].root + (progressions()[0].chords[(size_t) c].minor ? 12 : 0));
    for (int s = 0; s < numSteps; ++s)
        chordSteps[(size_t) s].store (defaultChordSteps[s] == '.' ? 0.0f : (float) (defaultChordSteps[s] - '0') / 9.0f);

    chordsParam = params.getRawParameterValue ("chords");
    mirrorParam = params.getRawParameterValue ("mirror");
    axisParam = params.getRawParameterValue ("mirror_axis");
    keyParam = params.getRawParameterValue ("key");
    chordLevelParam = params.getRawParameterValue ("chord_level");
    chordOctaveParam = params.getRawParameterValue ("chord_octave");
    chordGateParam = params.getRawParameterValue ("chord_gate");
    chordBrightParam = params.getRawParameterValue ("chord_bright");
    midiPartParam = params.getRawParameterValue ("midi_part");
    runParam = params.getRawParameterValue ("run");
    soundParam = params.getRawParameterValue ("sound");
    midiParam = params.getRawParameterValue ("midi");
    swingParam = params.getRawParameterValue ("swing");
    masterParam = params.getRawParameterValue ("master");
}

bool RuedaProcessor::isBusesLayoutSupported (const BusesLayout& layouts) const
{
    const auto out = layouts.getMainOutputChannelSet();
    return out == juce::AudioChannelSet::stereo() || out == juce::AudioChannelSet::mono();
}

void RuedaProcessor::prepareToPlay (double sampleRate, int)
{
    sampleRateHz = sampleRate;
    synth.prepare (sampleRate);
    chordSynth.prepare (sampleRate);
    wasActive = false;
    chordLevel.reset (sampleRate, 0.02);
    chordLevel.setCurrentAndTargetValue (chordLevelParam->load());
    chordBright.reset (sampleRate, 0.02);
    chordBright.setCurrentAndTargetValue (chordBrightParam->load());
    clock.reset();
    pendingOffs.fill ({});
    for (int t = 0; t < numTracks; ++t)
    {
        levels[(size_t) t].reset (sampleRate, 0.02);
        levels[(size_t) t].setCurrentAndTargetValue (trackParams[(size_t) t].level->load());
    }
    master.reset (sampleRate, 0.02);
    master.setCurrentAndTargetValue (juce::Decibels::decibelsToGain (masterParam->load()));
}

//==============================================================================
bool RuedaProcessor::isAudible (int track) const
{
    bool anySolo = false;
    for (const auto& p : trackParams)
        anySolo = anySolo || p.solo->load() > 0.5f;
    const auto& p = trackParams[(size_t) track];
    return p.mute->load() < 0.5f && (! anySolo || p.solo->load() > 0.5f);
}

void RuedaProcessor::addHit (int offset, int track, float velocity)
{
    if (numHits < (int) hits.size())
        hits[(size_t) numHits++] = { offset, track, velocity, {}, 0 };
}

void RuedaProcessor::collectIncomingNotes (const juce::MidiBuffer& midi)
{
    for (const auto metadata : midi)
    {
        const auto message = metadata.getMessage();
        if (! message.isNoteOn())
            continue;

        // Snare y ghost comparten nota por defecto: la velocidad decide cuál suena.
        int match = -1;
        for (int t = 0; t < numTracks; ++t)
            if (juce::roundToInt (trackParams[(size_t) t].note->load()) == message.getNoteNumber())
                if (match < 0 || (t == ghost && message.getFloatVelocity() < 0.5f))
                    match = t;

        if (match >= 0 && isAudible (match))
            addHit (metadata.samplePosition, match, message.getFloatVelocity());
    }
}

void RuedaProcessor::flushNoteOffs (juce::MidiBuffer& midi, int upToOffset)
{
    for (auto& off : pendingOffs)
        if (off.note >= 0 && off.samplesLeft <= upToOffset)
        {
            midi.addEvent (juce::MidiMessage::noteOff (off.channel, off.note), off.samplesLeft);
            off.note = -1;
        }
}

void RuedaProcessor::sendNote (juce::MidiBuffer& midi, int channel, int note, float velocity, int offset, int gate)
{
    flushNoteOffs (midi, offset);
    PendingOff* slot = nullptr;
    for (auto& off : pendingOffs)
    {
        if (off.note == note && off.channel == channel)
        {
            midi.addEvent (juce::MidiMessage::noteOff (channel, note), offset);
            off.note = -1;
        }
        if (off.note < 0 && slot == nullptr)
            slot = &off;
    }
    if (slot == nullptr)
        return;

    midi.addEvent (juce::MidiMessage::noteOn (channel, note, velocity), offset);
    *slot = { note, offset + juce::jmax (1, gate), channel };
}

void RuedaProcessor::endNotes (juce::MidiBuffer& midi, int channel, int offset)
{
    flushNoteOffs (midi, offset);
    for (auto& off : pendingOffs)
        if (off.note >= 0 && (channel == 0 || off.channel == channel))
        {
            midi.addEvent (juce::MidiMessage::noteOff (off.channel, off.note), offset);
            off.note = -1;
        }
}

void RuedaProcessor::playChord (juce::MidiBuffer& midi, int slot, float velocity, int offset, int gate, bool sendMidi)
{
    const auto chord = getSoundingChord (slot);
    if (! chord.on || numHits >= (int) hits.size())
        return;

    const auto notes = voicing (chord, juce::roundToInt (chordOctaveParam->load()));
    hits[(size_t) numHits++] = { offset, numTracks, velocity, notes, gate };
    if (! sendMidi)
        return;
    endNotes (midi, chordChannel, offset); // un acorde corta al anterior
    for (const int note : notes)
        sendNote (midi, chordChannel, note, velocity, offset, gate);
}

void RuedaProcessor::processBlock (juce::AudioBuffer<float>& buffer, juce::MidiBuffer& midi)
{
    juce::ScopedNoDenormals noDenormals;
    const int numSamples = buffer.getNumSamples();
    buffer.clear();

    numHits = 0;
    collectIncomingNotes (midi);
    midi.clear();

    // Reloj: manda el host; la vista previa usa uno propio cuando está detenido.
    double bpm = 0.0, ppq = 0.0;
    bool playing = false;
    if (auto* head = getPlayHead())
        if (const auto position = head->getPosition())
        {
            bpm = position->getBpm().orFallback (0.0);
            const auto hostPpq = position->getPpqPosition();
            playing = position->getIsPlaying() && hostPpq.hasValue();
            ppq = hostPpq.orFallback (0.0);
        }

    currentBpm.store (bpm);
    hostPlaying.store (playing);
    if (bpm <= 0.0)
    {
        const int suggested = presets()[(size_t) presetIndex.load()].bpm;
        bpm = suggested > 0 ? suggested : 120.0;
    }
    const double ppqPerSample = bpm / (60.0 * sampleRateHz);

    bool active = false;
    if (playing)
    {
        previewing.store (false);
        active = runParam->load() > 0.5f;
    }
    else if (previewing.load())
    {
        active = true;
        ppq = previewPpq;
        previewPpq = std::fmod (previewPpq + numSamples * ppqPerSample, 4.0);
    }
    if (! previewing.load())
        previewPpq = 0.0;

    if (active)
    {
        const int part = juce::roundToInt (midiPartParam->load());
        const bool midiOn = midiParam->load() > 0.5f, sendMidi = midiOn && part != 2, sendChords = midiOn && part != 1;
        const bool playChords = chordsAudible();
        const int chordGate = (int) (chordGateParam->load() * 0.25 / ppqPerSample);
        const int gate = (int) (0.125 / ppqPerSample); // medio paso

        clock.process (ppq, ppqPerSample, numSamples, swingParam->load(), [&] (int step, int offset, juce::int64 bar)
        {
            const int slot = (int) (((bar % numChords) + numChords) % numChords);
            playingChord.store (slot);
            if (const float v = getChordStep (step); playChords && v > 0.0f)
                playChord (midi, slot, v, offset, chordGate, sendChords);

            std::array<float, numTracks> velocity {};
            for (int t = 0; t < numTracks; ++t)
                if (isAudible (t))
                    velocity[(size_t) t] = getStep (t, step);

            for (int t = 0; t < numTracks; ++t)
            {
                const float v = velocity[(size_t) t];
                if (v <= 0.0f)
                    continue;

                addHit (offset, t, v);
                if (sendMidi && ! isMaskedByLouderTrack (t, velocity))
                    sendNote (midi, drumChannel, noteFor (t), v, offset, gate);
            }
        });

        const double steps = std::fmod (ppq * 4.0, (double) numSteps);
        playPosition.store ((float) (steps < 0.0 ? steps + numSteps : steps));
    }
    else
    {
        clock.reset();
        if (wasActive)
        {
            endNotes (midi, 0, 0);
            chordSynth.release();
        }
        playPosition.store (-1.0f);
        playingChord.store (-1);
    }
    wasActive = active;

    // Escuchar un acorde al elegirlo, solo si no está sonando la secuencia de acordes.
    if (const int slot = auditionSlot.exchange (-1); slot >= 0 && ! (active && chordsAudible()))
        playChord (midi, slot, 0.85f, 0, (int) (0.7 * sampleRateHz), midiParam->load() > 0.5f && juce::roundToInt (midiPartParam->load()) != 1);

    flushNoteOffs (midi, numSamples - 1);
    for (auto& off : pendingOffs)
        off.samplesLeft -= numSamples;

    render (buffer);
}

int RuedaProcessor::noteFor (int track) const
{
    return juce::roundToInt (trackParams[(size_t) track].note->load());
}

/** Si dos pistas mandan la misma nota en el mismo paso, sale una sola: la más fuerte. */
bool RuedaProcessor::isMaskedByLouderTrack (int track, const std::array<float, numTracks>& velocity) const
{
    for (int other = 0; other < numTracks; ++other)
    {
        const float a = velocity[(size_t) other], b = velocity[(size_t) track];
        if (other != track && noteFor (other) == noteFor (track) && a > 0.0f && (a > b || (juce::exactlyEqual (a, b) && other < track)))
            return true;
    }
    return false;
}

void RuedaProcessor::render (juce::AudioBuffer<float>& buffer)
{
    std::stable_sort (hits.begin(), hits.begin() + numHits, [] (const Hit& a, const Hit& b) { return a.offset < b.offset; });

    const bool soundOn = soundParam->load() > 0.5f;
    for (int t = 0; t < numTracks; ++t)
        levels[(size_t) t].setTargetValue (trackParams[(size_t) t].level->load());
    master.setTargetValue (juce::Decibels::decibelsToGain (masterParam->load()));

    constexpr float headroom = 0.58f; // deja unos 3 dB libres con el ritmo completo
    chordLevel.setTargetValue (chordLevelParam->load());
    chordBright.setTargetValue (chordBrightParam->load());
    int nextHit = 0;
    for (int i = 0; i < buffer.getNumSamples(); ++i)
    {
        for (; nextHit < numHits && hits[(size_t) nextHit].offset <= i; ++nextHit)
        {
            const auto& hit = hits[(size_t) nextHit];
            if (! soundOn)
                continue;
            if (hit.track == numTracks)
            {
                chordSynth.trigger (hit.notes, hit.velocity, hit.gate);
                continue;
            }
            const auto& p = trackParams[(size_t) hit.track];
                            synth.trigger (hit.track, hit.velocity, p.tune->load(), p.decay->load());
        }

        float mix = 0.0f;
        for (int t = 0; t < numTracks; ++t)
            mix += synth.next (t) * levels[(size_t) t].getNextValue();
        mix += chordSynth.next (chordBright.getNextValue()) * chordLevel.getNextValue();
        mix *= headroom * master.getNextValue();

        // Limitador suave: transparente bajo -3 dB y nunca pasa de 0 dBFS.
        const float level = std::abs (mix);
        if (level > 0.7f)
            mix = std::copysign (0.7f + 0.3f * std::tanh ((level - 0.7f) / 0.3f), mix);

        for (int ch = 0; ch < buffer.getNumChannels(); ++ch)
            buffer.setSample (ch, i, mix);
    }
}

//==============================================================================
void RuedaProcessor::setStep (int track, int step, float velocity)
{
    pattern[(size_t) track][(size_t) step].store (juce::jlimit (0.0f, 1.0f, velocity));
    updateHostDisplay (ChangeDetails().withNonParameterStateChanged (true));
}

void RuedaProcessor::loadPreset (int index)
{
    const auto& preset = presets()[(size_t) index];
    presetIndex.store (index);
    for (int t = 0; t < numTracks; ++t)
        for (int s = 0; s < numSteps; ++s)
            pattern[(size_t) t][(size_t) s].store (presetVelocity (preset, t, s));

    if (auto* swing = params.getParameter ("swing"))
    {
        swing->beginChangeGesture();
        swing->setValueNotifyingHost ((float) preset.swing / 100.0f);
        swing->endChangeGesture();
    }
    updateHostDisplay (ChangeDetails().withNonParameterStateChanged (true));
}

bool RuedaProcessor::rowMatchesPreset (int track) const
{
    const auto& preset = presets()[(size_t) presetIndex.load()];
    for (int s = 0; s < numSteps; ++s)
        if (std::abs (getStep (track, s) - presetVelocity (preset, track, s)) > 0.01f)
            return false;
    return true;
}

Chord RuedaProcessor::getChord (int slot) const
{
    const int v = chords[(size_t) slot].load();
    return { v % 12, (v / 12) % 2 == 1, v < 24 };
}

Chord RuedaProcessor::getSoundingChord (int slot) const
{
    const auto chord = getChord (slot);
    return mirrorParam->load() > 0.5f ? mirrored (chord, getAxis(), getKey()) : chord;
}

void RuedaProcessor::setChord (int slot, Chord c)
{
    chords[(size_t) slot].store (c.root + (c.minor ? 12 : 0) + (c.on ? 0 : 24));
    updateHostDisplay (ChangeDetails().withNonParameterStateChanged (true));
}

void RuedaProcessor::loadProgression (int index)
{
    for (int c = 0; c < numChords; ++c)
        setChord (c, progressions()[(size_t) index].chords[(size_t) c]);
}

void RuedaProcessor::setChordStep (int step, float velocity)
{
    chordSteps[(size_t) step].store (juce::jlimit (0.0f, 1.0f, velocity));
    updateHostDisplay (ChangeDetails().withNonParameterStateChanged (true));
}

bool RuedaProcessor::chordsAudible() const
{
    for (const auto& p : trackParams)
        if (p.solo->load() > 0.5f)
            return false;
    return chordsParam->load() > 0.5f;
}

juce::MidiFile RuedaProcessor::createMidiFile (int bars, Part part) const
{
    constexpr int ticks = 960;
    const int suggested = presets()[(size_t) presetIndex.load()].bpm;
    const double hostBpm = currentBpm.load();
    const double bpm = hostBpm > 0.0 ? hostBpm : (suggested > 0 ? suggested : 120.0);
    const double swing = swingParam->load();

    juce::MidiMessageSequence notes;
    notes.addEvent (juce::MidiMessage::textMetaEvent (3, "Rueda"));
    notes.addEvent (juce::MidiMessage::timeSignatureMetaEvent (4, 4));
    notes.addEvent (juce::MidiMessage::tempoMetaEvent (juce::roundToInt (60000000.0 / bpm)));

    if (part == Part::chords)
    {
        struct Event { double start; int slot; float velocity; };
        std::vector<Event> events;
        for (int bar = 0; bar < bars; ++bar)
            for (int step = 0; step < numSteps; ++step)
                if (const float v = getChordStep (step); v > 0.0f && getChord (bar % numChords).on)
                    events.push_back ({ std::round ((bar * 4.0 + step * 0.25 + swingOffset (step, swing)) * ticks), bar % numChords, v });

        for (size_t i = 0; i < events.size(); ++i)
        {
            const double limit = i + 1 < events.size() ? events[i + 1].start : bars * 4.0 * ticks;
            const double end = juce::jmin (limit, events[i].start + std::round (chordGateParam->load() * 0.25 * ticks));
            for (const int note : voicing (getSoundingChord (events[i].slot), juce::roundToInt (chordOctaveParam->load())))
            {
                notes.addEvent (juce::MidiMessage::noteOn (1, note, events[i].velocity), events[i].start);
                notes.addEvent (juce::MidiMessage::noteOff (1, note), end);
            }
        }
    }

    for (int bar = 0; bar < bars && part == Part::drums; ++bar)
        for (int step = 0; step < numSteps; ++step)
        {
            std::array<float, numTracks> velocity {};
            for (int t = 0; t < numTracks; ++t)
                if (isAudible (t))
                    velocity[(size_t) t] = getStep (t, step);

            const double start = std::round ((bar * 4.0 + step * 0.25 + swingOffset (step, swing)) * ticks);
            for (int t = 0; t < numTracks; ++t)
                if (velocity[(size_t) t] > 0.0f && ! isMaskedByLouderTrack (t, velocity))
                {
                    notes.addEvent (juce::MidiMessage::noteOn (1, noteFor (t), velocity[(size_t) t]), start);
                    notes.addEvent (juce::MidiMessage::noteOff (1, noteFor (t)), start + ticks / 8);
                }
        }

    notes.addEvent (juce::MidiMessage::endOfTrack(), bars * 4.0 * ticks);
    notes.updateMatchedPairs();

    juce::MidiFile file;
    file.setTicksPerQuarterNote (ticks);
    file.addTrack (notes);
    return file;
}

//==============================================================================
void RuedaProcessor::getStateInformation (juce::MemoryBlock& destination)
{
    auto state = params.copyState();
    state.setProperty ("preset", utf8 (presets()[(size_t) presetIndex.load()].name), nullptr);
    state.setProperty ("tab", selectedTab.load(), nullptr);
    state.setProperty ("scale", uiScale.load(), nullptr);

    auto steps = state.getOrCreateChildWithName ("PATTERN", nullptr);
    for (int t = 0; t < numTracks; ++t)
    {
        juce::StringArray row;
        for (int s = 0; s < numSteps; ++s)
            row.add (juce::String (getStep (t, s), 3));
        steps.setProperty (tracks[(size_t) t].id, row.joinIntoString (" "), nullptr);
    }

    juce::StringArray chordRow, stepRow;
    for (const auto& c : chords)
        chordRow.add (juce::String (c.load()));
    for (int s = 0; s < numSteps; ++s)
        stepRow.add (juce::String (getChordStep (s), 3));
    steps.setProperty ("chords", chordRow.joinIntoString (" "), nullptr);
    steps.setProperty ("chord_steps", stepRow.joinIntoString (" "), nullptr);

    if (const auto xml = state.createXml())
        copyXmlToBinary (*xml, destination);
}

void RuedaProcessor::setStateInformation (const void* data, int size)
{
    const auto xml = getXmlFromBinary (data, size);
    if (xml == nullptr || ! xml->hasTagName (params.state.getType()))
        return;

    const auto state = juce::ValueTree::fromXml (*xml);
    const auto steps = state.getChildWithName ("PATTERN");
    for (int t = 0; t < numTracks; ++t)
    {
        const auto row = juce::StringArray::fromTokens (steps.getProperty (tracks[(size_t) t].id).toString(), " ", "");
        for (int s = 0; s < numSteps && row.size() == numSteps; ++s)
            pattern[(size_t) t][(size_t) s].store (juce::jlimit (0.0f, 1.0f, row[s].getFloatValue()));
    }

    const auto chordRow = juce::StringArray::fromTokens (steps.getProperty ("chords").toString(), " ", "");
    for (int c = 0; c < numChords && chordRow.size() == numChords; ++c)
        chords[(size_t) c].store (juce::jlimit (0, 47, chordRow[c].getIntValue()));
    const auto stepRow = juce::StringArray::fromTokens (steps.getProperty ("chord_steps").toString(), " ", "");
    for (int s = 0; s < numSteps && stepRow.size() == numSteps; ++s)
        chordSteps[(size_t) s].store (juce::jlimit (0.0f, 1.0f, stepRow[s].getFloatValue()));

    const auto presetName = state.getProperty ("preset").toString();
    for (size_t i = 0; i < presets().size(); ++i)
        if (presetName == utf8 (presets()[i].name))
            presetIndex.store ((int) i);

    selectedTab.store (juce::jlimit (0, chordTab, (int) state.getProperty ("tab", (int) numTracks)));
    uiScale.store (juce::jlimit (0.7f, 2.0f, (float) state.getProperty ("scale", 1.0f)));
    params.replaceState (state);
}

juce::AudioProcessorEditor* RuedaProcessor::createEditor() { return new RuedaEditor (*this); }

juce::AudioProcessor* JUCE_CALLTYPE createPluginFilter() { return new RuedaProcessor(); }
