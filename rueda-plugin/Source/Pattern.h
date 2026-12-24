#pragma once
#include <juce_core/juce_core.h>
#include <array>

namespace rueda
{
enum Track { kick, snare, hat, ghost, numTracks };
constexpr int numSteps = 16;

inline juce::String utf8 (const char* s) { return juce::String::fromUTF8 (s); }

struct TrackInfo
{
    const char* id;
    const char* name;
    juce::uint32 colour;
    int midiNote; // General MIDI
};

inline constexpr std::array<TrackInfo, numTracks> tracks {{
    { "kick",  "KICK",  0xff4a9eff, 36 },
    { "snare", "SNARE", 0xffb084ff, 38 },
    { "hat",   "HAT",   0xff3ecfc6, 42 },
    { "ghost", "GHOST", 0xffffb84d, 38 },
}};

/** Posición estilo "2.3" = beat 2, tercer 16avo. El primero de cada beat es ".0". */
inline juce::String stepLabel (int step)
{
    const int sub = step % 4;
    return juce::String (step / 4 + 1) + "." + juce::String (sub == 0 ? 0 : sub + 1);
}

/** Cada fila son 16 pasos: '.' apagado, '1'..'9' velocidad. */
struct Preset
{
    const char* name;
    int bpm;
    int swing;
    std::array<const char*, numTracks> rows;
    std::array<const char*, numTracks> tips;
};

inline const std::array<Preset, 6>& presets()
{
    static const std::array<Preset, 6> list {{
        { "DNB TWO-STEP", 174, 0,
          {{ "9.........9.....", "....9.......9...", "8.5.8.5.8.5.8.5.", ".......3.3......" }},
          {{ "En el 1 y en el \"y\" del 3.",
             "Fuerte, en el 2 y el 4. Manda en todo el beat.",
             "En corcheas, más fuerte sobre el pulso.",
             "Suaves, a cada lado del 3. Dan el shuffle." }} },
        { "HOUSE 4X4", 124, 0,
          {{ "9...9...9...9...", "....8.......8...", "..8...8...8...8.", ".......2.......3" }},
          {{ "En los cuatro pulsos.", "En el 2 y el 4.", "Siempre a contratiempo.", "Apenas se oyen: empujan al pulso siguiente." }} },
        { "DEMBOW", 95, 0,
          {{ "9...9...9...9...", "...8..8....8..8.", "6.4.6.4.6.4.6.4.", "................" }},
          {{ "En los cuatro pulsos.", "El 3-3-2 repetido dos veces.", "En corcheas, parejos.", "" }} },
        { "BOOM BAP", 90, 35,
          {{ "9......5..9.....", "....9.......9...", "7.5.7.5.7.5.7.5.", ".........2.....2" }},
          {{ "Pesado en el 1, con un golpe de paso antes del 3.", "En el 2 y el 4.", "En corcheas, con swing.", "Rellenos muy suaves entre golpes." }} },
        { "UK GARAGE", 132, 45,
          {{ "9.........8.....", "....9.......9...", "..8..48...8..48.", ".......3.3......" }},
          {{ "Se salta el 2 y el 4.", "En el 2 y el 4.", "A contratiempo, con notas de paso.", "A cada lado del 3." }} },
        { "PATRÓN VACÍO", 0, 0,
          {{ "................", "................", "................", "................" }},
          {{ "", "", "", "" }} },
    }};
    return list;
}

inline float presetVelocity (const Preset& p, int track, int step)
{
    const char c = p.rows[(size_t) track][step];
    return c == '.' ? 0.0f : (float) (c - '0') / 9.0f;
}

/** Velocidad de un paso recién encendido: los hats pegan más fuerte en el pulso y los ghosts van suaves. */
inline float defaultVelocity (int track, int step)
{
    switch (track)
    {
        case hat:   return step % 4 == 0 ? 8.0f / 9.0f : 5.0f / 9.0f;
        case ghost: return 3.0f / 9.0f;
        default:    return 1.0f;
    }
}

/** Atraso del paso (en negras). Con swing al 100% los pasos pares caen en tresillo. */
inline double swingOffset (int step, double swing)
{
    return (step & 1) != 0 ? swing * 0.25 / 3.0 : 0.0;
}
} // namespace rueda
