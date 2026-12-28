# Rueda

Secuenciador circular de 16 pasos para FL Studio (VST3, Windows 64 bits), con batería sintetizada, acordes con espejo
(mayor <-> menor) y salida MIDI.
Las instrucciones de uso están en [LEEME.txt](LEEME.txt).

| Archivo | Qué hace |
| --- | --- |
| `Source/Pattern.h` | Pistas, posiciones y ritmos incluidos. Aquí se agregan ritmos nuevos |
| `Source/StepClock.h` | Convierte la posición del host en pasos exactos a nivel de sample |
| `Source/DrumSynth.h` | Síntesis de kick, snare, hat y ghost |
| `Source/Chords.h` | Acordes, la matemática del espejo, progresiones y su sinte |
| `Source/PluginProcessor.*` | Parámetros, audio, MIDI, estado y exportación a `.mid` |
| `Source/PluginEditor.*` | Interfaz |
| `Tests/Tests.cpp` | Pruebas del motor y capturas de la interfaz |

## Compilar para Windows desde Linux

```sh
apt install g++-mingw-w64-x86-64-posix cmake ninja-build
cmake -S . -B build -G Ninja -DCMAKE_BUILD_TYPE=Release -DCMAKE_TOOLCHAIN_FILE=cmake/mingw-w64.cmake
ninja -C build Rueda_VST3
```

El resultado queda en `build/Rueda_artefacts/Release/VST3/Rueda.vst3`.

## Pruebas (en Linux)

```sh
cmake -S . -B build-tests -G Ninja -DCMAKE_BUILD_TYPE=Release -DRUEDA_TESTS=ON
ninja -C build-tests RuedaTests
xvfb-run ./build-tests/RuedaTests_artefacts/Release/RuedaTests
```

## Licencias

Usa JUCE 7.0.12 bajo GPLv3, así que si se distribuye el plugin hay que hacerlo también bajo GPLv3 (con el código)
o comprar una licencia de JUCE. Las fuentes Anton y Barlow son OFL (`Resources/fonts`).
