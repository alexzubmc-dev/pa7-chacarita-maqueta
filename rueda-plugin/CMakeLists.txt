cmake_minimum_required(VERSION 3.22)
project(Rueda VERSION 1.0.0 LANGUAGES C CXX)

set(CMAKE_CXX_STANDARD 17)
set(CMAKE_CXX_STANDARD_REQUIRED ON)
set(CMAKE_CXX_EXTENSIONS OFF)

# JUCE 7.0.12 es la última versión que se puede compilar con MinGW.
set(JUCE_DIR "" CACHE PATH "Copia local de JUCE 7.0.12 (vacío = descargar)")
if(JUCE_DIR)
    add_subdirectory(${JUCE_DIR} JUCE EXCLUDE_FROM_ALL)
else()
    include(FetchContent)
    FetchContent_Declare(JUCE
        GIT_REPOSITORY https://github.com/juce-framework/JUCE.git
        GIT_TAG 7.0.12
        GIT_SHALLOW ON)
    FetchContent_MakeAvailable(JUCE)
endif()

juce_add_plugin(Rueda
    PRODUCT_NAME "Rueda"
    COMPANY_NAME "Rueda"
    BUNDLE_ID com.rueda.stepsequencer
    PLUGIN_MANUFACTURER_CODE Rued
    PLUGIN_CODE Rda1
    FORMATS VST3 Standalone
    IS_SYNTH TRUE
    NEEDS_MIDI_INPUT TRUE
    NEEDS_MIDI_OUTPUT TRUE
    VST3_CATEGORIES Instrument Drum
    VST3_AUTO_MANIFEST FALSE
    COPY_PLUGIN_AFTER_BUILD FALSE)

juce_add_binary_data(RuedaFonts SOURCES
    Resources/fonts/Anton-Regular.ttf
    Resources/fonts/Barlow-Medium.ttf
    Resources/fonts/Barlow-SemiBold.ttf
    Resources/fonts/Barlow-Bold.ttf)

set(RUEDA_SOURCES Source/PluginProcessor.cpp Source/PluginEditor.cpp)
set(RUEDA_DEFS
    JUCE_WEB_BROWSER=0
    JUCE_USE_CURL=0
    JUCE_VST3_CAN_REPLACE_VST2=0
    JUCE_DISPLAY_SPLASH_SCREEN=0
    JUCE_REPORT_APP_USAGE=0)

target_sources(Rueda PRIVATE ${RUEDA_SOURCES})
target_compile_definitions(Rueda PUBLIC ${RUEDA_DEFS})
target_link_libraries(Rueda
    PRIVATE RuedaFonts juce::juce_audio_utils
    PUBLIC juce::juce_recommended_config_flags juce::juce_recommended_warning_flags)

if(MINGW)
    # Un solo archivo sin DLLs extra que instalar.
    target_link_options(Rueda PUBLIC -static -static-libgcc -static-libstdc++ $<$<CONFIG:Release>:-s>)
endif()

option(RUEDA_TESTS "Compilar las pruebas" OFF)
if(RUEDA_TESTS)
    juce_add_console_app(RuedaTests PRODUCT_NAME "RuedaTests")
    target_sources(RuedaTests PRIVATE Tests/Tests.cpp ${RUEDA_SOURCES})
    target_include_directories(RuedaTests PRIVATE Source)
    target_compile_definitions(RuedaTests PRIVATE ${RUEDA_DEFS}
        JucePlugin_Name="Rueda" JucePlugin_IsSynth=1 JucePlugin_WantsMidiInput=1
        JucePlugin_ProducesMidiOutput=1 JucePlugin_IsMidiEffect=0)
    target_link_libraries(RuedaTests PRIVATE RuedaFonts juce::juce_audio_utils
        juce::juce_recommended_config_flags juce::juce_recommended_warning_flags)
endif()
