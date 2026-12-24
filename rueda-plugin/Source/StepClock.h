#pragma once
#include "Pattern.h"
#include <cmath>

namespace rueda
{
/** Convierte la posición del host en disparos de pasos, exactos a nivel de sample.

    Cada bloque cubre una ventana de tiempo que parte justo donde terminó la anterior, así
    ningún paso se pierde ni se repite aunque el host redondee la posición o haga loop. */
class StepClock
{
public:
    void reset() { running = false; }

    template <typename Fire>
    void process (double ppq, double ppqPerSample, int numSamples, double swing, Fire&& fire)
    {
        if (numSamples <= 0 || ppqPerSample <= 0.0)
            return;

        constexpr double bar = 4.0, stepLength = 0.25, eps = 1.0e-9;
        double from = ppq - 0.01; // al arrancar, atrapa un paso que quedó apenas antes del bloque

        if (running)
        {
            const double drift = std::remainder (ppq - expected, bar);
            if (std::abs (drift) < 0.03 + 2.0 * ppqPerSample)
                from = ppq - drift;
        }

        const double to = juce::jmax (from, ppq + numSamples * ppqPerSample);

        for (auto n = (juce::int64) std::floor (from / stepLength) - 1; (double) n * stepLength < to; ++n)
        {
            const int step = (int) (((n % numSteps) + numSteps) % numSteps);
            const double time = (double) n * stepLength + swingOffset (step, swing);

            if (time >= from - eps && time < to - eps)
                fire (step, juce::jlimit (0, numSamples - 1, (int) std::lround ((time - ppq) / ppqPerSample)));
        }

        expected = to;
        running = true;
    }

private:
    bool running = false;
    double expected = 0.0;
};
} // namespace rueda
