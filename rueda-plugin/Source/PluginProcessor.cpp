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
        hits[(size_t) numHits++] = { offset, track, velocity };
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
            midi.addEvent (juce::MidiMessage::noteOff (1, off.note), off.samplesLeft);
            off.note = -1;
        }
}

void RuedaProcessor::sendNote (juce::MidiBuffer& midi, int note, float velocity, int offset, int gate)
{
    flushNoteOffs (midi, offset);
    PendingOff* slot = nullptr;
    for (auto& off : pendingOffs)
    {
        if (off.note == note)
        {
            midi.addEvent (juce::MidiMessage::noteOff (1, note), offset);
            off.note = -1;
        }
        if (off.note < 0 && slot == nullptr)
            slot = &off;
    }
    if (slot == nullptr)
        return;

    midi.addEvent (juce::MidiMessage::noteOn (1, note, velocity), offset);
    *slot = { note, offset + juce::jmax (1, gate) };
}

void RuedaProcessor::endAllNotes (juce::MidiBuffer& midi)
{
    for (auto& off : pendingOffs)
        if (off.note >= 0)
        {
            midi.addEvent (juce::MidiMessage::noteOff (1, off.note), 0);
            off.note = -1;
        }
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
        const bool sendMidi = midiParam->load() > 0.5f;
        const int gate = (int) (0.125 / ppqPerSample); // medio paso

        clock.process (ppq, ppqPerSample, numSamples, swingParam->load(), [&] (int step, int offset)
        {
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
                    sendNote (midi, noteFor (t), v, offset, gate);
            }
        });

        const double steps = std::fmod (ppq * 4.0, (double) numSteps);
        playPosition.store ((float) (steps < 0.0 ? steps + numSteps : steps));
    }
    else
    {
        clock.reset();
        endAllNotes (midi);
        playPosition.store (-1.0f);
    }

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
    int nextHit = 0;
    for (int i = 0; i < buffer.getNumSamples(); ++i)
    {
        for (; nextHit < numHits && hits[(size_t) nextHit].offset <= i; ++nextHit)
        {
            const auto& hit = hits[(size_t) nextHit];
            const auto& p = trackParams[(size_t) hit.track];
            if (soundOn)
                synth.trigger (hit.track, hit.velocity, p.tune->load(), p.decay->load());
        }

        float mix = 0.0f;
        for (int t = 0; t < numTracks; ++t)
            mix += synth.next (t) * levels[(size_t) t].getNextValue();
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

juce::MidiFile RuedaProcessor::createMidiFile (int bars) const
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

    for (int bar = 0; bar < bars; ++bar)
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

    const auto presetName = state.getProperty ("preset").toString();
    for (size_t i = 0; i < presets().size(); ++i)
        if (presetName == utf8 (presets()[i].name))
            presetIndex.store ((int) i);

    selectedTab.store (juce::jlimit (0, (int) numTracks, (int) state.getProperty ("tab", (int) numTracks)));
    uiScale.store (juce::jlimit (0.7f, 2.0f, (float) state.getProperty ("scale", 1.0f)));
    params.replaceState (state);
}

juce::AudioProcessorEditor* RuedaProcessor::createEditor() { return new RuedaEditor (*this); }

juce::AudioProcessor* JUCE_CALLTYPE createPluginFilter() { return new RuedaProcessor(); }
