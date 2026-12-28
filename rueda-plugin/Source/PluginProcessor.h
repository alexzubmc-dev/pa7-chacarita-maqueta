#pragma once
#include <juce_audio_utils/juce_audio_utils.h>
#include "Chords.h"
#include "DrumSynth.h"
#include "Pattern.h"
#include "StepClock.h"
#include <atomic>

class RuedaProcessor final : public juce::AudioProcessor
{
public:
    RuedaProcessor();

    void prepareToPlay (double sampleRate, int samplesPerBlock) override;
    void releaseResources() override {}
    bool isBusesLayoutSupported (const BusesLayout&) const override;
    void processBlock (juce::AudioBuffer<float>&, juce::MidiBuffer&) override;

    juce::AudioProcessorEditor* createEditor() override;
    bool hasEditor() const override { return true; }

    const juce::String getName() const override { return "Rueda"; }
    bool acceptsMidi() const override { return true; }
    bool producesMidi() const override { return true; }
    // Suena sola, sin recibir notas: con cola infinita el host no la da por terminada.
    double getTailLengthSeconds() const override { return std::numeric_limits<double>::infinity(); }

    int getNumPrograms() override { return 1; }
    int getCurrentProgram() override { return 0; }
    void setCurrentProgram (int) override {}
    const juce::String getProgramName (int) override { return "Rueda"; }
    void changeProgramName (int, const juce::String&) override {}

    void getStateInformation (juce::MemoryBlock&) override;
    void setStateInformation (const void*, int) override;

    //==============================================================================
    float getStep (int track, int step) const { return pattern[(size_t) track][(size_t) step].load (std::memory_order_relaxed); }
    void setStep (int track, int step, float velocity);
    void loadPreset (int index);
    int getPresetIndex() const { return presetIndex.load(); }
    bool rowMatchesPreset (int track) const;
    bool isAudible (int track) const;

    enum class Part { drums, chords };
    /** Archivo .mid de la batería (respeta mute, solo y swing) o de los acordes (respeta el espejo). */
    juce::MidiFile createMidiFile (int bars, Part) const;

    rueda::Chord getChord (int slot) const;           // como se escribió
    rueda::Chord getSoundingChord (int slot) const;   // después del espejo
    void setChord (int slot, rueda::Chord);
    void loadProgression (int index);
    float getChordStep (int step) const { return chordSteps[(size_t) step].load (std::memory_order_relaxed); }
    void setChordStep (int step, float velocity);
    rueda::Axis getAxis() const { return axisParam->load() > 0.5f ? rueda::Axis::key : rueda::Axis::chord; }
    int getKey() const { return juce::roundToInt (keyParam->load()); }
    bool chordsAudible() const;
    /** Toca un acorde suelto si no hay nada sonando. */
    void audition (int slot) { auditionSlot.store (slot); }

    juce::String paramId (int track, const char* name) const { return juce::String (rueda::tracks[(size_t) track].id) + "_" + name; }

    juce::AudioProcessorValueTreeState params;

    std::atomic<bool> previewing { false };    // suena sin que el host esté en play
    std::atomic<bool> hostPlaying { false };
    std::atomic<float> playPosition { -1.0f }; // en pasos (0..16), -1 si está detenido
    std::atomic<double> currentBpm { 0.0 };    // 0 = el host aún no informa el tempo
    std::atomic<int> selectedTab { rueda::numTracks }; // 0..3 capas, 4 todo, 5 acordes
    std::atomic<int> selectedChord { 0 };
    std::atomic<int> playingChord { -1 };
    static constexpr int allTab = rueda::numTracks, chordTab = rueda::numTracks + 1;
    std::atomic<float> uiScale { 1.0f };

private:
    struct TrackParams { std::atomic<float> *level, *tune, *decay, *note, *mute, *solo; };
    struct Hit { int offset; int track; float velocity; std::array<int, 4> notes; int gate; }; // track == numTracks: acorde
    struct PendingOff { int note = -1; int samplesLeft = 0; int channel = 1; };
    static constexpr int drumChannel = 1, chordChannel = 2;

    static juce::AudioProcessorValueTreeState::ParameterLayout createLayout();
    void collectIncomingNotes (const juce::MidiBuffer&);
    void addHit (int offset, int track, float velocity);
    void playChord (juce::MidiBuffer&, int slot, float velocity, int offset, int gate, bool sendMidi);
    void sendNote (juce::MidiBuffer&, int channel, int note, float velocity, int offset, int gate);
    void flushNoteOffs (juce::MidiBuffer&, int upToOffset);
    void endNotes (juce::MidiBuffer&, int channel, int offset); // canal 0 = todos
    void render (juce::AudioBuffer<float>&);
    int noteFor (int track) const;
    bool isMaskedByLouderTrack (int track, const std::array<float, rueda::numTracks>& velocity) const;

    std::array<std::array<std::atomic<float>, rueda::numSteps>, rueda::numTracks> pattern;
    std::atomic<int> presetIndex { 0 };
    std::array<std::atomic<int>, rueda::numChords> chords; // raíz + 12 si es menor + 24 si está en silencio
    std::array<std::atomic<float>, rueda::numSteps> chordSteps;
    std::atomic<int> auditionSlot { -1 };

    std::array<TrackParams, rueda::numTracks> trackParams;
    std::atomic<float> *runParam, *soundParam, *midiParam, *swingParam, *masterParam, *midiPartParam;
    std::atomic<float> *chordsParam, *mirrorParam, *axisParam, *keyParam, *chordLevelParam, *chordOctaveParam, *chordGateParam, *chordBrightParam;

    rueda::StepClock clock;
    rueda::DrumSynth synth;
    rueda::ChordSynth chordSynth;
    double sampleRateHz = 44100.0, previewPpq = 0.0;
    std::array<Hit, 256> hits;
    int numHits = 0;
    std::array<PendingOff, 24> pendingOffs;
    std::array<juce::SmoothedValue<float>, rueda::numTracks> levels;
    juce::SmoothedValue<float> master, chordLevel, chordBright;
    bool wasActive = false;

    JUCE_DECLARE_NON_COPYABLE_WITH_LEAK_DETECTOR (RuedaProcessor)
};
