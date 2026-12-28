#pragma once
#include "Pattern.h"
#include <cmath>

namespace rueda
{
constexpr int numChords = 4; // un acorde por compás

/** Un acorde es un triángulo en el círculo de 12 notas. */
struct Chord
{
    int root = 0;
    bool minor = false, on = true;

    std::array<int, 3> notes() const { return { root, (root + (minor ? 3 : 4)) % 12, (root + 7) % 12 }; }
    bool operator== (const Chord& o) const { return root == o.root && minor == o.minor && on == o.on; }
};

inline const char* noteName (int note)
{
    static constexpr std::array<const char*, 12> names { "C", "Db", "D", "Eb", "E", "F", "F#", "G", "Ab", "A", "Bb", "B" };
    return names[(size_t) (((note % 12) + 12) % 12)];
}

inline juce::String chordName (const Chord& c) { return juce::String (noteName (c.root)) + (c.minor ? "m" : ""); }

/** Dónde se pone el espejo. */
enum class Axis
{
    chord, // entre la raíz y la quinta de cada acorde: C -> Cm
    key    // entre la raíz y la quinta de la tonalidad (armonía negativa): en C, G -> Fm
};

/** El espejo manda la nota n a (suma - n). El eje cruza el círculo en suma / 2. */
inline int mirrorSum (const Chord& c, Axis axis, int key) { return 2 * (axis == Axis::chord ? c.root : key) + 7; }

inline Chord mirrored (const Chord& c, Axis axis, int key)
{
    const int root = axis == Axis::chord ? c.root : ((2 * key - c.root) % 12 + 12) % 12;
    return { root, ! c.minor, c.on };
}

/** Bajo más tres voces, siempre en la misma zona para que los cambios de acorde no salten. */
inline std::array<int, 4> voicing (const Chord& c, int octave)
{
    std::array<int, 4> out { 36 + c.root + 12 * octave, 0, 0, 0 };
    const auto pcs = c.notes();
    for (size_t i = 0; i < pcs.size(); ++i)
        out[i + 1] = 55 + ((pcs[i] - 55) % 12 + 12) % 12 + 12 * octave;
    return out;
}

struct Progression { const char* name; std::array<Chord, numChords> chords; };

inline const std::array<Progression, 5>& progressions()
{
    static const std::array<Progression, 5> list {{
        { "C  Am  F  G",   {{ { 0, false }, { 9, true },  { 5, false },  { 7, false } }} },
        { "C  G  Am  F",   {{ { 0, false }, { 7, false }, { 9, true },   { 5, false } }} },
        { "Am  F  C  G",   {{ { 9, true },  { 5, false }, { 0, false },  { 7, false } }} },
        { "Dm  Bb  F  C",  {{ { 2, true },  { 10, false }, { 5, false }, { 0, false } }} },
        { "Cm  Ab  Fm  G", {{ { 0, true },  { 8, false }, { 5, true },   { 7, false } }} },
    }};
    return list;
}

inline constexpr const char* defaultChordSteps = "9.....7...8.....";

//==============================================================================
/** Sinte de acordes: dos sierras por nota, bajo y un filtro que se cierra tras el ataque. */
class ChordSynth
{
public:
    void prepare (double newRate) { rate = (float) newRate; sets = {}; }

    void trigger (const std::array<int, 4>& notes, float velocity, int gateSamples)
    {
        sets[(size_t) current].release (rate, 0.004f);
        current ^= 1;
        auto& s = sets[(size_t) current];
        s = {};
        for (size_t i = 0; i < notes.size(); ++i)
            s.step[i] = 440.0f * std::pow (2.0f, ((float) notes[i] - 69.0f) / 12.0f) / rate;
        for (size_t i = 0; i < s.phase.size(); ++i)
            s.phase[i] = std::fmod (0.37f * (float) i, 1.0f);
        s.gain = 0.35f + 0.65f * velocity;
        s.gate = juce::jmax (1, gateSamples);
        s.fade = 1.0f;
        s.fadeCoef = 1.0f;
        s.active = true;
    }

    void release() { for (auto& s : sets) s.release (rate, 0.05f); }

    float next (float brightness)
    {
        float out = 0.0f;
        for (auto& s : sets)
            if (s.active)
                out += render (s, brightness);
        return out;
    }

private:
    struct Set
    {
        std::array<float, 4> step {};
        std::array<float, 8> phase {};
        float gain = 0, attack = 0, tail = 1, fade = 0, fadeCoef = 1, low = 0, band = 0, g = 0.1f;
        int gate = 0, untilUpdate = 0;
        bool active = false;

        void release (float sampleRate, float seconds)
        {
            gate = 0;
            fadeCoef = juce::jmin (fadeCoef, std::exp (-1.0f / (seconds * sampleRate)));
        }
    };

    static float saw (float& phase, float step)
    {
        phase += step;
        if (phase >= 1.0f) phase -= 1.0f;
        float y = 2.0f * phase - 1.0f;
        if (phase < step)               { const float t = phase / step;          y -= t + t - t * t - 1.0f; }
        else if (phase > 1.0f - step)   { const float t = (phase - 1.0f) / step; y -= t * t + t + t + 1.0f; }
        return y;
    }

    float render (Set& s, float brightness)
    {
        if (s.gate > 0 && --s.gate == 0)
            s.release (rate, 0.05f);

        s.attack += (1.0f - s.attack) * juce::jmin (1.0f, 1.0f / (0.003f * rate));
        s.tail *= 1.0f - 1.0f / (0.22f * rate);
        s.fade *= s.fadeCoef;
        if (s.fade < 2.0e-4f)
        {
            s.active = false;
            return 0.0f;
        }

        if (--s.untilUpdate <= 0)
        {
            s.untilUpdate = 16;
            const float hz = 380.0f * std::pow (2.0f, brightness * 4.0f) * (0.7f + 1.6f * s.tail);
            s.g = std::tan (juce::MathConstants<float>::pi * juce::jmin (hz, rate * 0.4f) / rate);
        }

        float mix = std::sin (juce::MathConstants<float>::twoPi * s.phase[0]) * 0.9f;
        s.phase[0] += s.step[0];
        if (s.phase[0] >= 1.0f) s.phase[0] -= 1.0f;
        mix += 0.22f * saw (s.phase[1], s.step[0]);
        for (size_t i = 1; i < 4; ++i)
            mix += 0.36f * (saw (s.phase[i * 2], s.step[i] * 1.0025f) + saw (s.phase[i * 2 + 1], s.step[i] * 0.9975f));

        constexpr float k = 1.25f;
        const float hp = (mix - (k + s.g) * s.band - s.low) / (1.0f + s.g * (s.g + k));
        const float bp = s.g * hp + s.band, lp = s.g * bp + s.low;
        s.band = s.g * hp + bp;
        s.low = s.g * bp + lp;
        return lp * s.gain * s.attack * (0.55f + 0.45f * s.tail) * s.fade * 0.30f;
    }

    float rate = 44100.0f;
    std::array<Set, 2> sets {};
    int current = 0;
};
} // namespace rueda
