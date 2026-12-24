#pragma once
#include "Pattern.h"
#include <cmath>

namespace rueda
{
/** Batería sintetizada: no usa samples. */
class DrumVoice
{
public:
    void start (int trackToPlay, float velocity, float tuneSemis, float decayScale, double sampleRate)
    {
        track = trackToPlay;
        rate = (float) sampleRate;
        vel = velocity;
        gain = std::pow (velocity, 1.4f);
        tune = std::pow (2.0f, tuneSemis / 12.0f);
        attack = 0.0f;
        attackInc = 1.0f / (0.0004f * rate);
        fade = 1.0f;
        fadeCoef = 1.0f;
        phase.fill (0.0f);
        lowA = bandA = lowB = bandB = 0.0f;
        body = noiseEnv = pitchFast = pitchSlow = click = 1.0f;

        switch (track)
        {
            case kick:
                bodyCoef = decay (0.115f * decayScale);
                pitchFastCoef = decay (0.011f);
                pitchSlowCoef = decay (0.045f);
                clickCoef = decay (0.0022f);
                noiseEnv = 0.0f; noiseCoef = 0.0f;
                setFilter (3200.0f);
                break;
            case snare:
                bodyCoef = decay (0.060f * decayScale);
                pitchFastCoef = decay (0.014f);
                noiseCoef = decay (0.085f * decayScale);
                clickCoef = decay (0.0015f);
                setFilter (1700.0f * tune);
                break;
            case ghost:
                bodyCoef = decay (0.034f * decayScale);
                pitchFastCoef = decay (0.010f);
                noiseCoef = decay (0.042f * decayScale);
                click = 0.0f; clickCoef = 0.0f;
                setFilter (1300.0f * tune);
                break;
            default:
                bodyCoef = decay (0.030f * decayScale);
                noiseCoef = decay (0.034f * decayScale);
                click = 0.0f; clickCoef = 0.0f;
                setFilter (7200.0f * std::sqrt (tune));
                break;
        }
        active = true;
    }

    /** Corta la voz en ~2 ms para que el golpe siguiente no haga clic. */
    void choke() { if (active) fadeCoef = decay (0.0006f); }
    void stop()  { active = false; }
    bool isActive() const { return active; }

    float next()
    {
        if (! active)
            return 0.0f;

        float out = 0.0f;
        switch (track)
        {
            case kick:  out = nextKick(); break;
            case snare: out = nextSnare (0.62f, 0.62f); break;
            case ghost: out = nextSnare (0.60f, 0.46f); break;
            default:    out = nextHat(); break;
        }

        attack = juce::jmin (1.0f, attack + attackInc);
        out *= gain * attack * fade;
        fade *= fadeCoef;

        body *= bodyCoef;
        noiseEnv *= noiseCoef;
        click *= clickCoef;
        if (fade < 1.0e-3f || (body < 1.0e-4f && noiseEnv < 1.0e-4f))
            active = false;
        return out;
    }

private:
    float decay (float seconds) const { return std::exp (-1.0f / (seconds * rate)); }

    void setFilter (float hz)
    {
        const float w = juce::MathConstants<float>::pi * juce::jmin (hz, rate * 0.45f) / rate;
        g = std::tan (w);
        k = 1.2f;
        a1 = 1.0f / (1.0f + g * (g + k));
    }

    /** Pasa altos de estado variable (TPT). */
    float highpass (float in, float& low, float& band) const
    {
        const float hp = (in - (k + g) * band - low) * a1;
        const float bp = g * hp + band;
        const float lp = g * bp + low;
        band = g * hp + bp;
        low = g * bp + lp;
        return hp;
    }

    float noise()
    {
        seed ^= seed << 13; seed ^= seed >> 17; seed ^= seed << 5;
        return (float) (juce::int32) seed * (1.0f / 2147483648.0f);
    }

    float sine (size_t i, float hz)
    {
        phase[i] += hz / rate;
        phase[i] -= std::floor (phase[i]);
        return std::sin (juce::MathConstants<float>::twoPi * phase[i]);
    }

    float nextKick()
    {
        const float hz = 50.0f * tune * (1.0f + 3.6f * pitchFast + 1.1f * pitchSlow);
        pitchFast *= pitchFastCoef;
        pitchSlow *= pitchSlowCoef;
        const float tone = std::tanh (sine (0, hz) * body * 1.9f) * 0.86f;
        return tone + highpass (noise(), lowA, bandA) * click * 0.35f;
    }

    float nextSnare (float toneLevel, float noiseLevel)
    {
        const float bend = 1.0f + 0.9f * pitchFast;
        pitchFast *= pitchFastCoef;
        const float tone = (sine (0, 188.0f * tune * bend) + 0.55f * sine (1, 331.0f * tune * bend)) * body;
        const float rattle = highpass (noise(), lowA, bandA) * noiseEnv;
        return std::tanh (1.5f * (tone * toneLevel + rattle * noiseLevel) + noise() * click * 0.4f) * 0.80f;
    }

    float nextHat()
    {
        static constexpr std::array<float, 6> hz { 328.5f, 487.0f, 591.4f, 836.3f, 864.0f, 1280.0f };
        float metal = 0.0f;
        for (size_t i = 0; i < hz.size(); ++i)
        {
            phase[i] += hz[i] * tune / rate;
            phase[i] -= std::floor (phase[i]);
            metal += phase[i] < 0.5f ? 1.0f : -1.0f;
        }
        const float mix = metal * 0.11f * body + noise() * 0.55f * noiseEnv;
        const float bright = highpass (highpass (mix, lowA, bandA), lowB, bandB);
        return bright * (0.55f + 0.2f * vel);
    }

    int track = kick;
    bool active = false;
    float rate = 44100.0f, vel = 0, gain = 0, tune = 1, attack = 0, attackInc = 1, fade = 1, fadeCoef = 1;
    float body = 0, bodyCoef = 0, noiseEnv = 0, noiseCoef = 0, click = 0, clickCoef = 0;
    float pitchFast = 0, pitchFastCoef = 0, pitchSlow = 0, pitchSlowCoef = 0;
    float g = 0, k = 1, a1 = 1, lowA = 0, bandA = 0, lowB = 0, bandB = 0;
    std::array<float, 6> phase {};
    juce::uint32 seed = 0x9e3779b9u;
};

class DrumSynth
{
public:
    void prepare (double newRate)
    {
        rate = newRate;
        for (auto& pair : voices)
            for (auto& v : pair)
                v.stop();
    }

    void trigger (int track, float velocity, float tune, float decay)
    {
        auto& pair = voices[(size_t) track];
        auto& current = nextVoice[(size_t) track];
        pair[(size_t) current].choke();
        current ^= 1;
        pair[(size_t) current].start (track, velocity, tune, decay, rate);
    }

    float next (int track)
    {
        auto& pair = voices[(size_t) track];
        return pair[0].next() + pair[1].next();
    }

private:
    double rate = 44100.0;
    std::array<std::array<DrumVoice, 2>, numTracks> voices;
    std::array<int, numTracks> nextVoice {};
};
} // namespace rueda
