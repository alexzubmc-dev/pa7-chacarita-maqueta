#pragma once
#include "PluginProcessor.h"

namespace rueda
{
struct Fonts
{
    juce::Typeface::Ptr title, medium, semibold, bold;
    Fonts();
};

class Theme final : public juce::LookAndFeel_V4
{
public:
    Theme();
    void drawRotarySlider (juce::Graphics&, int, int, int, int, float, float, float, juce::Slider&) override;
    juce::Font getPopupMenuFont() override;
    juce::Typeface::Ptr getTypefaceForFont (const juce::Font&) override;

    juce::SharedResourcePointer<Fonts> fonts;
};

/** Foto del estado visible, para redibujar solo cuando algo cambió. */
struct ViewState
{
    std::array<std::array<float, numSteps>, numTracks> steps {};
    std::array<bool, numTracks> mute {}, solo {}, audible {};
    std::array<Chord, numChords> chords {}, sounding {};
    std::array<float, numSteps> chordSteps {};
    int tab = numTracks, preset = 0, bpm = 0, slot = 0, playingSlot = -1, key = 0, midiMode = 0;
    Axis axis = Axis::chord;
    bool chordsOn = false, chordsAudible = false, mirror = false;
    bool edited = false, hostPlaying = false, previewing = false;

    bool operator== (const ViewState&) const;
    bool chordTab() const { return tab == RuedaProcessor::chordTab; }
    bool shows (int track) const { return tab == numTracks || tab == track; }
};

struct Shared
{
    RuedaProcessor& processor;
    ViewState view;
    float position = -1.0f;
    std::function<void (const juce::String&)> hint;
    std::function<void (int)> selectTab;

    /** Brillo de un paso recién tocado: 1 al golpear y se apaga en unos dos pasos. */
    float flash (int track, int step) const;
    float chordFlash (int step) const;
    float age (int step) const;
};

class CircleView final : public juce::Component
{
public:
    explicit CircleView (Shared& s) : shared (s) {}
    void invalidate() { cache = {}; repaint(); }
    void paint (juce::Graphics&) override;
    void resized() override { cache = {}; }
    void mouseMove (const juce::MouseEvent&) override;
    void mouseExit (const juce::MouseEvent&) override;
    void mouseDown (const juce::MouseEvent&) override;

private:
    void paintStatic (juce::Graphics&) const;
    juce::Point<float> pointFor (float step, float radius) const;
    int stepAt (juce::Point<float>) const;
    float radius() const { return (float) juce::jmin (getWidth(), getHeight()) * 0.5f - 38.0f; }
    juce::Point<float> labelCentre (int step) const;

    Shared& shared;
    juce::Image cache;
    int hovered = -1;
};

class GridView final : public juce::Component
{
public:
    explicit GridView (Shared& s) : shared (s) {}
    void paint (juce::Graphics&) override;
    void mouseMove (const juce::MouseEvent&) override;
    void mouseExit (const juce::MouseEvent&) override;
    void mouseDown (const juce::MouseEvent&) override;
    void mouseDrag (const juce::MouseEvent&) override;
    void mouseWheelMove (const juce::MouseEvent&, const juce::MouseWheelDetails&) override;

private:
    enum class Gesture { none, paint, velocity };
    juce::Rectangle<float> cell (int track, int step) const;
    juce::Rectangle<float> smallButton (int track, int index) const;
    juce::Point<int> cellAt (juce::Point<float>) const; // x = paso, y = pista, -1 si no hay
    void showHint (juce::Point<int>);
    void toggleParam (int track, const char* name);

    Shared& shared;
    Gesture gesture = Gesture::none;
    bool painting = false;
    juce::Point<int> last { -1, -1 };
    float startVelocity = 0.0f;
};

/** Las 12 notas en círculo: el acorde es un triángulo y el espejo lo da vuelta. */
class ChordView final : public juce::Component
{
public:
    explicit ChordView (Shared& s) : shared (s) {}
    void paint (juce::Graphics&) override;
    void mouseMove (const juce::MouseEvent&) override;
    void mouseExit (const juce::MouseEvent&) override;
    void mouseDown (const juce::MouseEvent&) override;
    /** Avanza el volteo; devuelve true mientras se mueve. */
    bool animate();

private:
    juce::Point<float> pointFor (float note, float radius) const;
    int noteAt (juce::Point<float>) const;
    float radius() const { return (float) juce::jmin (getWidth(), getHeight()) * 0.5f - 44.0f; }

    Shared& shared;
    float flip = 0.0f; // 0 = original, 1 = reflejado
    int hovered = -1;
};

/** Los cuatro acordes (uno por compás) y los pasos en que se tocan. */
class ChordStrip final : public juce::Component
{
public:
    explicit ChordStrip (Shared& s) : shared (s) {}
    void paint (juce::Graphics&) override;
    void mouseMove (const juce::MouseEvent&) override;
    void mouseExit (const juce::MouseEvent&) override { shared.hint ({}); }
    void mouseDown (const juce::MouseEvent&) override;
    void mouseDrag (const juce::MouseEvent&) override;
    void mouseWheelMove (const juce::MouseEvent&, const juce::MouseWheelDetails&) override;

private:
    juce::Rectangle<float> card (int slot) const { return { 148.0f * (float) slot, 0.0f, 140.0f, 92.0f }; }
    juce::Rectangle<float> cell (int step) const;
    int cardAt (juce::Point<float>) const;
    int stepAt (juce::Point<float>) const;

    Shared& shared;
    int last = -1;
    bool painting = false;
};

class LayerTabs final : public juce::Component
{
public:
    explicit LayerTabs (Shared& s) : shared (s) {}
    void paint (juce::Graphics&) override;
    void mouseDown (const juce::MouseEvent&) override;

private:
    Shared& shared;
};

class InfoCard final : public juce::Component
{
public:
    explicit InfoCard (Shared& s) : shared (s) {}
    void paint (juce::Graphics&) override;

private:
    Shared& shared;
};

class Knob final : public juce::Component
{
public:
    Knob (juce::RangedAudioParameter&, const juce::String& label, juce::Colour, int visibleTab);
    void paint (juce::Graphics&) override;
    void resized() override;
    const int tab; // pestaña donde se ve; -1 = siempre

private:
    juce::RangedAudioParameter& parameter;
    juce::String label;
    juce::Slider slider;
    juce::SliderParameterAttachment attachment;
};

/** Botón tipo píldora; si recibe un parámetro funciona como interruptor. */
class Pill final : public juce::Button
{
public:
    Pill (const juce::String& label, juce::Colour, juce::RangedAudioParameter* = nullptr);
    void paintButton (juce::Graphics&, bool, bool) override;
    void setTinted() { tinted = true; }

private:
    juce::Colour colour;
    bool tinted = false; // conserva su color también apagado
    std::unique_ptr<juce::ButtonParameterAttachment> attachment;
};

/** Se arrastra a FL Studio, o se hace clic para guardar el .mid. */
class MidiDrag final : public juce::Component
{
public:
    explicit MidiDrag (RuedaProcessor& p) : processor (p) {}
    void paint (juce::Graphics&) override;
    void mouseEnter (const juce::MouseEvent&) override { repaint(); }
    void mouseExit (const juce::MouseEvent&) override { repaint(); }
    void mouseDown (const juce::MouseEvent&) override { dragging = false; }
    void mouseDrag (const juce::MouseEvent&) override;
    void mouseUp (const juce::MouseEvent&) override;

private:
    juce::String fileName() const;
    bool write (const juce::File&) const;

    RuedaProcessor& processor;
    bool dragging = false;
    std::unique_ptr<juce::FileChooser> chooser;
};

class Content final : public juce::Component
{
public:
    explicit Content (RuedaProcessor&);
    void paint (juce::Graphics&) override;
    void resized() override;
    void mouseEnter (const juce::MouseEvent&) override;
    void refresh();

    static constexpr int width = 960, height = 700;

private:
    ViewState readView() const;
    void showPresets();
    void showKeys();
    void setParam (const char* id, float value);
    void layoutForTab();
    void setHint (const juce::String&);

    Shared shared;
    juce::String hint;
    CircleView circle;
    GridView grid;
    ChordView chordView;
    ChordStrip chordStrip;
    LayerTabs tabs;
    InfoCard card;
    juce::OwnedArray<Knob> knobs;
    Pill preview, run, sound, midi, presetButton, chordsOn, mirror, axis, quality, key;
    MidiDrag midiDrag;
};
} // namespace rueda

class RuedaEditor final : public juce::AudioProcessorEditor, private juce::Timer
{
public:
    explicit RuedaEditor (RuedaProcessor&);
    ~RuedaEditor() override;
    void paint (juce::Graphics&) override;
    void resized() override;

private:
    void timerCallback() override { content.refresh(); }

    RuedaProcessor& ruedaProcessor;
    rueda::Theme theme;
    rueda::Content content;

    JUCE_DECLARE_NON_COPYABLE_WITH_LEAK_DETECTOR (RuedaEditor)
};
