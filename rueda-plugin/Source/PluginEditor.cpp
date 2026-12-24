#include "PluginEditor.h"
#include "BinaryData.h"

namespace rueda
{
namespace colours
{
    const juce::Colour background { 0xff060a12 }, panel { 0xff0f1623 }, cellOff { 0xff0c121d }, cellBeat { 0xff171e2b },
        line { 0xff222c3d }, dim { 0xff7c879f }, faint { 0xff465067 }, accent { 0xff4a9eff }, white { 0xffffffff };
}

static juce::Colour colourOf (int track)
{
    return track < numTracks ? juce::Colour (tracks[(size_t) track].colour) : colours::accent;
}

Fonts::Fonts()
{
    const auto load = [] (const char* data, int size) { return juce::Typeface::createSystemTypefaceFor (data, (size_t) size); };
    title    = load (BinaryData::AntonRegular_ttf, BinaryData::AntonRegular_ttfSize);
    medium   = load (BinaryData::BarlowMedium_ttf, BinaryData::BarlowMedium_ttfSize);
    semibold = load (BinaryData::BarlowSemiBold_ttf, BinaryData::BarlowSemiBold_ttfSize);
    bold     = load (BinaryData::BarlowBold_ttf, BinaryData::BarlowBold_ttfSize);
}

enum class Weight { title, medium, semibold, bold };

static juce::Font font (Weight weight, float height)
{
    juce::SharedResourcePointer<Fonts> f;
    const auto& face = weight == Weight::title ? f->title : weight == Weight::medium ? f->medium
                     : weight == Weight::semibold ? f->semibold : f->bold;
    return juce::Font (face).withHeight (height);
}

//==============================================================================
Theme::Theme()
{
    setColour (juce::PopupMenu::backgroundColourId, colours::panel);
    setColour (juce::PopupMenu::textColourId, colours::white);
    setColour (juce::PopupMenu::highlightedBackgroundColourId, colours::accent);
    setColour (juce::PopupMenu::highlightedTextColourId, colours::background);
}

juce::Font Theme::getPopupMenuFont() { return font (Weight::semibold, 17.0f); }

juce::Typeface::Ptr Theme::getTypefaceForFont (const juce::Font& f)
{
    return f.getTypefaceName() == juce::Font::getDefaultSansSerifFontName() ? fonts->medium : LookAndFeel_V4::getTypefaceForFont (f);
}

void Theme::drawRotarySlider (juce::Graphics& g, int x, int y, int w, int h, float proportion, float startAngle, float endAngle, juce::Slider& slider)
{
    const auto area = juce::Rectangle<int> (x, y, w, h).toFloat().reduced (4.0f);
    const auto centre = area.getCentre();
    const float radius = juce::jmin (area.getWidth(), area.getHeight()) * 0.5f;
    const float angle = startAngle + proportion * (endAngle - startAngle);
    const auto colour = slider.findColour (juce::Slider::rotarySliderFillColourId);
    const bool bipolar = slider.getMinimum() < 0.0 && juce::approximatelyEqual (slider.getMinimum(), -slider.getMaximum());
    const float origin = bipolar ? (startAngle + endAngle) * 0.5f : startAngle;
    const juce::PathStrokeType stroke (3.5f, juce::PathStrokeType::curved, juce::PathStrokeType::rounded);

    juce::Path track, value;
    track.addCentredArc (centre.x, centre.y, radius, radius, 0.0f, startAngle, endAngle, true);
    g.setColour (colours::line);
    g.strokePath (track, stroke);
    value.addCentredArc (centre.x, centre.y, radius, radius, 0.0f, juce::jmin (origin, angle), juce::jmax (origin, angle), true);
    g.setColour (colour);
    g.strokePath (value, stroke);

    g.setColour (colours::cellBeat.brighter (slider.isMouseOverOrDragging() ? 0.15f : 0.0f));
    g.fillEllipse (juce::Rectangle<float> (radius * 1.45f, radius * 1.45f).withCentre (centre));
    g.setColour (colours::white);
    g.drawLine ({ centre.getPointOnCircumference (radius * 0.25f, angle), centre.getPointOnCircumference (radius * 0.62f, angle) }, 2.2f);
}

//==============================================================================
bool ViewState::operator== (const ViewState& o) const
{
    return steps == o.steps && mute == o.mute && solo == o.solo && audible == o.audible && tab == o.tab && preset == o.preset
        && bpm == o.bpm && edited == o.edited && hostPlaying == o.hostPlaying && previewing == o.previewing;
}

float Shared::flash (int track, int step) const
{
    if (position < 0.0f || view.steps[(size_t) track][(size_t) step] <= 0.0f || ! view.audible[(size_t) track])
        return 0.0f;
    float age = position - (float) step;
    if (age < 0.0f)
        age += (float) numSteps;
    return std::exp (-age * 1.3f);
}

//==============================================================================
juce::Point<float> CircleView::pointFor (float step, float r) const
{
    return getLocalBounds().toFloat().getCentre().getPointOnCircumference (r, step / (float) numSteps * juce::MathConstants<float>::twoPi);
}

juce::Point<float> CircleView::labelCentre (int step) const
{
    // A los costados la etiqueta es más ancha que alta y necesita un poco más de aire.
    const float sideways = std::abs (std::sin ((float) step / (float) numSteps * juce::MathConstants<float>::twoPi));
    return pointFor ((float) step, radius() + 22.0f + 7.0f * sideways);
}

int CircleView::stepAt (juce::Point<float> p) const
{
    for (int s = 0; s < numSteps; ++s)
        if (pointFor ((float) s, radius()).getDistanceFrom (p) < 24.0f || labelCentre (s).getDistanceFrom (p) < 15.0f)
            return s;
    return -1;
}

void CircleView::paintStatic (juce::Graphics& g) const
{
    const auto centre = getLocalBounds().toFloat().getCentre();
    const float r = radius();

    g.setColour (colours::line);
    g.drawEllipse (juce::Rectangle<float> (r * 2.0f, r * 2.0f).withCentre (centre), 1.5f);

    for (int s = 0; s < numSteps; ++s)
    {
        const bool beat = s % 4 == 0;
        g.setColour (colours::faint);
        g.fillEllipse (juce::Rectangle<float> (6.0f, 6.0f).withCentre (pointFor ((float) s, r)));
        g.setColour (beat ? colours::white : colours::dim);
        g.setFont (font (beat ? Weight::bold : Weight::semibold, 15.0f));
        g.drawText (stepLabel (s), juce::Rectangle<float> (34.0f, 18.0f).withCentre (labelCentre (s)), juce::Justification::centred, false);
    }

    // Del hat (fondo) hacia el kick, como capas apiladas.
    for (const int t : { hat, ghost, snare, kick })
    {
        juce::Path shape;
        int points = 0;
        for (int s = 0; s < numSteps; ++s)
            if (shared.view.steps[(size_t) t][(size_t) s] > 0.0f)
            {
                const auto p = pointFor ((float) s, r);
                if (points++ == 0) shape.startNewSubPath (p); else shape.lineTo (p);
            }
        if (points < 2)
            continue;
        if (points > 2)
            shape.closeSubPath();

        const auto colour = colourOf (t);
        const bool focused = shared.view.shows (t);
        const float strength = (focused ? 1.0f : 0.3f) * (shared.view.audible[(size_t) t] ? 1.0f : 0.25f);
        if (points > 2)
        {
            g.setColour (colour.withAlpha ((shared.view.tab == t ? 0.20f : 0.09f) * strength));
            g.fillPath (shape);
        }
        if (focused)
            for (const float glow : { 15.0f, 10.0f, 6.0f })
            {
                g.setColour (colour.withAlpha (0.11f * strength));
                g.strokePath (shape, juce::PathStrokeType (glow, juce::PathStrokeType::curved, juce::PathStrokeType::rounded));
            }
        g.setColour (colour.withAlpha ((focused ? 0.55f : 0.9f) * strength));
        g.strokePath (shape, juce::PathStrokeType (focused ? 2.6f : 1.2f, juce::PathStrokeType::curved, juce::PathStrokeType::rounded));
    }
}

void CircleView::paint (juce::Graphics& g)
{
    const float scale = juce::jmax (1.0f, g.getInternalContext().getPhysicalPixelScaleFactor());
    const int w = juce::roundToInt ((float) getWidth() * scale), h = juce::roundToInt ((float) getHeight() * scale);
    if (cache.getWidth() != w || cache.getHeight() != h)
    {
        cache = juce::Image (juce::Image::ARGB, w, h, true);
        juce::Graphics cg (cache);
        cg.addTransform (juce::AffineTransform::scale (scale));
        paintStatic (cg);
    }
    g.drawImage (cache, getLocalBounds().toFloat());

    static constexpr std::array<float, numTracks> size { 13.0f, 11.5f, 9.0f, 7.0f };
    const float r = radius();
    for (const int t : { kick, snare, hat, ghost })
        for (int s = 0; s < numSteps; ++s)
        {
            const float velocity = shared.view.steps[(size_t) t][(size_t) s];
            if (velocity <= 0.0f)
                continue;

            const auto p = pointFor ((float) s, r);
            const float alpha = (shared.view.shows (t) ? 1.0f : 0.35f) * (shared.view.audible[(size_t) t] ? 1.0f : 0.3f);
            const float flash = shared.flash (t, s) * alpha;
            const float dot = size[(size_t) t] * (0.72f + 0.28f * velocity) * (1.0f + 0.3f * flash);
            const auto circleOf = [p] (float radius) { return juce::Rectangle<float> (radius * 2.0f, radius * 2.0f).withCentre (p); };

            if (flash > 0.02f)
                for (const float halo : { 2.1f, 1.6f })
                {
                    g.setColour (colourOf (t).withAlpha (0.25f * flash));
                    g.fillEllipse (circleOf (dot * halo));
                }
            g.setColour (colours::background);
            g.fillEllipse (circleOf (dot));
            g.setColour (colourOf (t).brighter (0.15f).interpolatedWith (colours::white, 0.75f * flash).withMultipliedAlpha (alpha));
            g.fillEllipse (circleOf (dot));
        }

    if (hovered >= 0)
    {
        g.setColour (colours::white.withAlpha (0.8f));
        g.drawEllipse (juce::Rectangle<float> (34.0f, 34.0f).withCentre (pointFor ((float) hovered, r)), 1.5f);
    }

    const auto centre = getLocalBounds().toFloat().getCentre();
    g.setColour (colours::white);
    if (shared.position >= 0.0f)
    {
        const auto tip = pointFor (shared.position, r - 14.0f);
        g.drawLine ({ centre, tip }, 1.6f);
        g.fillEllipse (juce::Rectangle<float> (8.0f, 8.0f).withCentre (tip));
    }
    g.fillEllipse (juce::Rectangle<float> (8.0f, 8.0f).withCentre (centre));
}

void CircleView::mouseMove (const juce::MouseEvent& e)
{
    const int step = stepAt (e.position);
    if (std::exchange (hovered, step) != step)
        repaint();
    setMouseCursor (step >= 0 ? juce::MouseCursor::PointingHandCursor : juce::MouseCursor::NormalCursor);

    if (step < 0)
        shared.hint ({});
    else if (shared.view.tab < numTracks)
        shared.hint (stepLabel (step) + utf8 (" · clic: encender o apagar ") + tracks[(size_t) shared.view.tab].name);
    else
        shared.hint (stepLabel (step) + utf8 (" · elige una capa arriba para editarla en el círculo"));
}

void CircleView::mouseExit (const juce::MouseEvent&)
{
    hovered = -1;
    shared.hint ({});
    repaint();
}

void CircleView::mouseDown (const juce::MouseEvent& e)
{
    const int step = stepAt (e.position), track = shared.view.tab;
    if (step < 0)
        return;

    if (track < numTracks)
    {
        const bool on = shared.processor.getStep (track, step) > 0.0f;
        shared.processor.setStep (track, step, on ? 0.0f : defaultVelocity (track, step));
        return;
    }
    // En TODO, un clic sobre un golpe abre su capa.
    for (const int t : { ghost, hat, snare, kick })
        if (shared.view.steps[(size_t) t][(size_t) step] > 0.0f)
            return shared.selectTab (t);
}

//==============================================================================
juce::Rectangle<float> GridView::cell (int track, int step) const
{
    constexpr float left = 146.0f;
    const float w = ((float) getWidth() - left) / (float) numSteps, h = (float) getHeight() / (float) numTracks;
    return juce::Rectangle<float> (left + w * (float) step, h * (float) track, w, h).reduced (2.5f, 3.0f);
}

juce::Rectangle<float> GridView::smallButton (int track, int index) const
{
    return { 78.0f + 29.0f * (float) index, cell (track, 0).getCentreY() - 11.0f, 25.0f, 22.0f };
}

juce::Point<int> GridView::cellAt (juce::Point<float> p) const
{
    for (int t = 0; t < numTracks; ++t)
        for (int s = 0; s < numSteps; ++s)
            if (cell (t, s).expanded (2.5f, 3.0f).contains (p))
                return { s, t };
    return { -1, -1 };
}

void GridView::paint (juce::Graphics& g)
{
    const int current = shared.position >= 0.0f ? (int) shared.position % numSteps : -1;
    for (int t = 0; t < numTracks; ++t)
    {
        const auto colour = colourOf (t);
        const bool audible = shared.view.audible[(size_t) t];
        const float rowAlpha = (shared.view.shows (t) ? 1.0f : 0.5f) * (audible ? 1.0f : 0.4f);

        g.setColour (colour.withMultipliedAlpha (rowAlpha));
        g.setFont (font (Weight::bold, 17.0f));
        g.drawText (tracks[(size_t) t].name, juce::Rectangle<float> (0.0f, cell (t, 0).getY(), 76.0f, cell (t, 0).getHeight()), juce::Justification::centredLeft, false);

        for (int b = 0; b < 2; ++b)
        {
            const bool on = b == 0 ? shared.view.mute[(size_t) t] : shared.view.solo[(size_t) t];
            const auto area = smallButton (t, b);
            g.setColour (on ? (b == 0 ? juce::Colour (0xffff5c6c) : juce::Colour (0xffffd84d)) : colours::cellBeat);
            g.fillRoundedRectangle (area, 4.0f);
            g.setColour (on ? colours::background : colours::dim);
            g.setFont (font (Weight::bold, 14.0f));
            g.drawText (b == 0 ? "M" : "S", area, juce::Justification::centred, false);
        }

        for (int s = 0; s < numSteps; ++s)
        {
            const auto area = cell (t, s);
            const float velocity = shared.view.steps[(size_t) t][(size_t) s], flash = shared.flash (t, s);
            if (flash > 0.03f)
            {
                g.setColour (colour.withAlpha (0.35f * flash));
                g.fillRoundedRectangle (area.expanded (3.0f), 7.0f);
            }
            g.setColour (s % 4 == 0 ? colours::cellBeat : colours::cellOff);
            g.fillRoundedRectangle (area, 5.0f);
            if (velocity > 0.0f)
            {
                g.setColour (colour.withMultipliedAlpha ((0.35f + 0.65f * velocity) * rowAlpha).interpolatedWith (colours::white, 0.8f * flash));
                g.fillRoundedRectangle (area, 5.0f);
            }
            if (s == current)
            {
                g.setColour (colours::white);
                g.drawRoundedRectangle (area, 5.0f, 1.8f);
            }
        }
    }
}

void GridView::showHint (juce::Point<int> c)
{
    if (c.x < 0)
        return shared.hint ({});
    const float v = shared.processor.getStep (c.y, c.x);
    shared.hint (stepLabel (c.x) + utf8 (" · ") + tracks[(size_t) c.y].name
                 + (v > 0.0f ? utf8 (" · velocidad ") + juce::String (juce::roundToInt (v * 127.0f)) + utf8 (" · cámbiala con la rueda o arrastrando con clic derecho")
                             : utf8 (" · clic para encender")));
}

void GridView::mouseMove (const juce::MouseEvent& e)
{
    for (int t = 0; t < numTracks; ++t)
        for (int b = 0; b < 2; ++b)
            if (smallButton (t, b).contains (e.position))
                return shared.hint ((b == 0 ? "Silenciar " : "Escuchar solo ") + juce::String (tracks[(size_t) t].name));
    showHint (cellAt (e.position));
}

void GridView::mouseExit (const juce::MouseEvent&) { shared.hint ({}); }

void GridView::toggleParam (int track, const char* name)
{
    if (auto* p = shared.processor.params.getParameter (shared.processor.paramId (track, name)))
    {
        p->beginChangeGesture();
        p->setValueNotifyingHost (p->getValue() > 0.5f ? 0.0f : 1.0f);
        p->endChangeGesture();
    }
}

void GridView::mouseDown (const juce::MouseEvent& e)
{
    gesture = Gesture::none;
    last = cellAt (e.position);
    if (last.x < 0)
    {
        for (int t = 0; t < numTracks; ++t)
        {
            if (smallButton (t, 0).contains (e.position)) return toggleParam (t, "mute");
            if (smallButton (t, 1).contains (e.position)) return toggleParam (t, "solo");
            if (e.position.x < 76.0f && std::abs (e.position.y - cell (t, 0).getCentreY()) < cell (t, 0).getHeight() * 0.5f)
                return shared.selectTab (t);
        }
        return;
    }

    startVelocity = shared.processor.getStep (last.y, last.x);
    if (e.mods.isPopupMenu() || e.mods.isAltDown())
    {
        gesture = startVelocity > 0.0f ? Gesture::velocity : Gesture::none;
        return;
    }
    gesture = Gesture::paint;
    painting = startVelocity <= 0.0f;
    shared.processor.setStep (last.y, last.x, painting ? defaultVelocity (last.y, last.x) : 0.0f);
    showHint (last);
}

void GridView::mouseDrag (const juce::MouseEvent& e)
{
    if (gesture == Gesture::velocity)
    {
        shared.processor.setStep (last.y, last.x, juce::jlimit (0.08f, 1.0f, startVelocity - (float) e.getDistanceFromDragStartY() / 120.0f));
        return showHint (last);
    }
    if (gesture != Gesture::paint)
        return;

    const auto c = cellAt (e.position);
    if (c.x < 0 || c == last)
        return;
    last = c;
    if ((shared.processor.getStep (c.y, c.x) > 0.0f) != painting)
        shared.processor.setStep (c.y, c.x, painting ? defaultVelocity (c.y, c.x) : 0.0f);
}

void GridView::mouseWheelMove (const juce::MouseEvent& e, const juce::MouseWheelDetails& wheel)
{
    const auto c = cellAt (e.position);
    if (c.x < 0)
        return;
    if (const float v = shared.processor.getStep (c.y, c.x); v > 0.0f)
        shared.processor.setStep (c.y, c.x, juce::jlimit (0.08f, 1.0f, v + (wheel.deltaY > 0.0f ? 0.05f : -0.05f)));
    showHint (c);
}

//==============================================================================
void LayerTabs::paint (juce::Graphics& g)
{
    constexpr int count = numTracks + 1;
    const float w = (float) getWidth() / (float) count;
    for (int i = 0; i < count; ++i)
    {
        const bool selected = shared.view.tab == i;
        const auto area = juce::Rectangle<float> (w * (float) i, 0.0f, w, (float) getHeight()).reduced (4.0f, 0.0f);
        g.setColour (selected ? colourOf (i) : colours::line);
        g.fillRoundedRectangle (area.withHeight (6.0f), 3.0f);
        g.setColour (selected ? colours::white : colours::dim);
        g.setFont (font (Weight::bold, 16.0f));
        g.drawText (juce::String (i + 1) + " " + (i < numTracks ? tracks[(size_t) i].name : "TODO"), area.withTrimmedTop (9.0f), juce::Justification::centredLeft, false);
    }
}

void LayerTabs::mouseDown (const juce::MouseEvent& e)
{
    shared.selectTab (juce::jlimit (0, (int) numTracks, e.x * (numTracks + 1) / getWidth()));
}

//==============================================================================
void InfoCard::paint (juce::Graphics& g)
{
    g.setColour (colours::panel);
    g.fillRoundedRectangle (getLocalBounds().toFloat(), 12.0f);
    auto area = getLocalBounds().reduced (18, 12);
    const int tab = shared.view.tab;

    juce::String title, positions, tip;
    if (tab == numTracks)
    {
        title = "LAS 4 CAPAS JUNTAS";
        positions = utf8 ("2.3 = beat 2, tercer 16avo del beat");
        tip = utf8 ("Elige una capa arriba para editarla por separado.");
    }
    else
    {
        juce::StringArray list;
        for (int s = 0; s < numSteps; ++s)
            if (shared.view.steps[(size_t) tab][(size_t) s] > 0.0f)
                list.add (stepLabel (s));
        title = juce::String (tracks[(size_t) tab].name) + utf8 (" · ") + juce::String (list.size()) + (list.size() == 1 ? " GOLPE" : " GOLPES");
        positions = list.isEmpty() ? utf8 ("Sin golpes: haz clic en el círculo o en la grilla.") : list.joinIntoString ("  ");
        if (shared.processor.rowMatchesPreset (tab))
            tip = utf8 (presets()[(size_t) shared.view.preset].tips[(size_t) tab]);
    }

    g.setColour (colourOf (tab));
    g.setFont (font (Weight::bold, 22.0f));
    g.drawText (title, area.removeFromTop (25), juce::Justification::centredLeft, false);
    g.setColour (colours::white);
    g.setFont (font (Weight::medium, 17.0f));
    g.drawFittedText (positions, area.removeFromTop (23), juce::Justification::centredLeft, 1, 0.6f);
    g.setColour (colours::dim);
    g.setFont (font (Weight::medium, 16.0f));
    g.drawFittedText (tip, area.removeFromTop (21), juce::Justification::centredLeft, 1, 0.8f);
}

//==============================================================================
Knob::Knob (juce::RangedAudioParameter& p, const juce::String& text, juce::Colour colour, int visibleTab)
    : tab (visibleTab), parameter (p), label (text),
      slider (juce::Slider::RotaryHorizontalVerticalDrag, juce::Slider::NoTextBox), attachment (p, slider)
{
    slider.setColour (juce::Slider::rotarySliderFillColourId, colour);
    slider.setDoubleClickReturnValue (true, p.convertFrom0to1 (p.getDefaultValue()));
    slider.onValueChange = [this] { repaint(); };
    slider.setTitle (text);
    slider.getProperties().set ("hint", text + utf8 (" · arrastra para cambiar, doble clic para volver al valor inicial"));
    addAndMakeVisible (slider);
}

void Knob::resized() { slider.setBounds (getLocalBounds().withTrimmedBottom (36)); }

void Knob::paint (juce::Graphics& g)
{
    auto area = getLocalBounds();
    g.setColour (colours::white);
    g.setFont (font (Weight::semibold, 15.0f));
    g.drawText (parameter.getCurrentValueAsText(), area.removeFromBottom (18), juce::Justification::centred, false);
    g.setColour (colours::dim);
    g.setFont (font (Weight::bold, 13.0f));
    g.drawText (label, area.removeFromBottom (17), juce::Justification::centred, false);
}

//==============================================================================
Pill::Pill (const juce::String& label, juce::Colour c, juce::RangedAudioParameter* parameter) : Button (label), colour (c)
{
    setButtonText (label);
    setMouseCursor (juce::MouseCursor::PointingHandCursor);
    if (parameter != nullptr)
    {
        setClickingTogglesState (true);
        attachment = std::make_unique<juce::ButtonParameterAttachment> (*parameter, *this);
    }
}

void Pill::paintButton (juce::Graphics& g, bool over, bool)
{
    const auto area = getLocalBounds().toFloat().reduced (1.0f);
    const bool on = getToggleState();
    g.setColour ((on ? colour : colours::cellBeat).brighter (over ? 0.12f : 0.0f));
    g.fillRoundedRectangle (area, 8.0f);
    g.setColour (on ? colours::background : colours::white.withAlpha (0.75f));
    g.setFont (font (Weight::bold, 15.0f));
    g.drawFittedText (getButtonText(), getLocalBounds().reduced (8, 0), juce::Justification::centred, 1, 0.8f);
}

//==============================================================================
void MidiDrag::paint (juce::Graphics& g)
{
    const auto area = getLocalBounds().toFloat().reduced (1.0f);
    g.setColour (colours::accent.withAlpha (isMouseOver() ? 0.22f : 0.12f));
    g.fillRoundedRectangle (area, 8.0f);
    juce::Path outline, dashed;
    outline.addRoundedRectangle (area, 8.0f);
    const float dashes[] { 5.0f, 4.0f };
    juce::PathStrokeType (1.4f).createDashedStroke (dashed, outline, dashes, 2);
    g.setColour (colours::accent);
    g.fillPath (dashed);
    g.setFont (font (Weight::bold, 15.0f));
    g.drawText ("ARRASTRA EL .MID A FL", getLocalBounds(), juce::Justification::centred, false);
}

juce::String MidiDrag::fileName() const
{
    return "Rueda - " + juce::File::createLegalFileName (utf8 (presets()[(size_t) processor.getPresetIndex()].name)) + ".mid";
}

bool MidiDrag::write (const juce::File& file) const
{
    juce::MemoryOutputStream data;
    return processor.createMidiFile (4).writeTo (data) && file.replaceWithData (data.getData(), data.getDataSize());
}

void MidiDrag::mouseDrag (const juce::MouseEvent& e)
{
    if (dragging || e.getDistanceFromDragStart() < 6)
        return;
    dragging = true;
    const auto folder = juce::File::getSpecialLocation (juce::File::tempDirectory).getChildFile ("Rueda");
    const auto file = folder.getChildFile (fileName());
    if (folder.createDirectory().wasOk() && write (file))
        juce::DragAndDropContainer::performExternalDragDropOfFiles ({ file.getFullPathName() }, false, this);
}

void MidiDrag::mouseUp (const juce::MouseEvent& e)
{
    if (dragging || ! getLocalBounds().contains (e.getPosition()))
        return;
    chooser = std::make_unique<juce::FileChooser> ("Guardar el ritmo como MIDI",
        juce::File::getSpecialLocation (juce::File::userDocumentsDirectory).getChildFile (fileName()), "*.mid");
    chooser->launchAsync (juce::FileBrowserComponent::saveMode | juce::FileBrowserComponent::canSelectFiles
                              | juce::FileBrowserComponent::warnAboutOverwriting,
        [safe = juce::Component::SafePointer<MidiDrag> (this)] (const juce::FileChooser& fc)
        {
            const auto file = fc.getResult();
            if (safe != nullptr && file != juce::File() && ! safe->write (file.withFileExtension ("mid")))
                juce::AlertWindow::showMessageBoxAsync (juce::MessageBoxIconType::WarningIcon, "Rueda", "No se pudo guardar el archivo en esa carpeta.");
        });
}

//==============================================================================
Content::Content (RuedaProcessor& p)
    : shared { p, {}, -1.0f, {}, {} },
      circle (shared), grid (shared), tabs (shared), card (shared),
      preview (utf8 ("PROBAR"), colours::white),
      run ("SECUENCIADOR", colours::accent, p.params.getParameter ("run")),
      sound ("SONIDO", colours::accent, p.params.getParameter ("sound")),
      midi ("SALIDA MIDI", colours::accent, p.params.getParameter ("midi")),
      presetButton ("CAMBIAR RITMO", colours::accent),
      midiDrag (p)
{
    shared.hint = [this] (const juce::String& text) { setHint (text); };
    shared.selectTab = [this] (int tab) { shared.processor.selectedTab.store (tab); refresh(); };

    const auto addKnob = [&] (const juce::String& id, const juce::String& label, juce::Colour colour, int tab)
    {
        addAndMakeVisible (knobs.add (new Knob (*p.params.getParameter (id), label, colour, tab)));
    };
    for (int t = 0; t < numTracks; ++t)
    {
        addKnob (p.paramId (t, "level"), "NIVEL", colourOf (t), t);
        addKnob (p.paramId (t, "tune"), "TONO", colourOf (t), t);
        addKnob (p.paramId (t, "decay"), utf8 ("DURACIÓN"), colourOf (t), t);
        addKnob (p.paramId (t, "note"), "NOTA MIDI", colourOf (t), t);
        addKnob (p.paramId (t, "level"), tracks[(size_t) t].name, colourOf (t), numTracks);
    }
    addKnob ("swing", "SWING", colours::accent, -1);
    addKnob ("master", "VOLUMEN", colours::accent, -1);

    for (auto* c : std::initializer_list<juce::Component*> { &circle, &grid, &tabs, &card, &preview, &run, &sound, &midi, &presetButton, &midiDrag })
        addAndMakeVisible (c);

    preview.onClick = [this] { shared.processor.previewing.store (! shared.processor.previewing.load()); refresh(); };
    presetButton.onClick = [this] { showPresets(); };

    const auto describe = [] (juce::Component& c, const char* text) { c.getProperties().set ("hint", utf8 (text)); };
    describe (preview, "Suena sin darle play a FL Studio");
    describe (run, "Encendido: la rueda toca junto con el play de FL. Se puede automatizar");
    describe (sound, "Batería interna. Apágala si vas a usar FPC u otro instrumento");
    describe (midi, "Manda las notas por el puerto MIDI de salida del plugin");
    describe (presetButton, "Cambia el ritmo de base. Reemplaza el patrón actual");
    describe (midiDrag, "4 compases · arrástralo al Channel Rack o Piano roll, o haz clic para guardarlo");
    describe (tabs, "Elige la capa que quieres ver y editar");

    addMouseListener (this, true);
    setSize (width, height);
    refresh();
}

ViewState Content::readView() const
{
    const auto& p = shared.processor;
    ViewState v;
    v.tab = p.selectedTab.load();
    v.preset = p.getPresetIndex();
    v.bpm = juce::roundToInt (p.currentBpm.load());
    v.hostPlaying = p.hostPlaying.load();
    v.previewing = p.previewing.load();
    for (int t = 0; t < numTracks; ++t)
    {
        const auto row = (size_t) t;
        for (int s = 0; s < numSteps; ++s)
            v.steps[row][(size_t) s] = p.getStep (t, s);
        v.mute[row] = p.params.getRawParameterValue (p.paramId (t, "mute"))->load() > 0.5f;
        v.solo[row] = p.params.getRawParameterValue (p.paramId (t, "solo"))->load() > 0.5f;
        v.audible[row] = p.isAudible (t);
        v.edited = v.edited || ! p.rowMatchesPreset (t);
    }
    return v;
}

void Content::refresh()
{
    auto now = readView();
    const float position = shared.processor.playPosition.load();
    const bool moved = ! juce::exactlyEqual (std::exchange (shared.position, position), position);

    if (! (now == shared.view))
    {
        shared.view = std::move (now);
        circle.invalidate();
        preview.setToggleState (shared.view.previewing, juce::dontSendNotification);
        preview.setButtonText (shared.view.previewing ? "PARAR" : "PROBAR");
        preview.setEnabled (! shared.view.hostPlaying);
        preview.setAlpha (shared.view.hostPlaying ? 0.4f : 1.0f);
        repaint();
    }
    else if (moved)
    {
        circle.repaint();
        grid.repaint();
    }
    for (auto* k : knobs)
        k->setVisible (k->tab < 0 || k->tab == shared.view.tab);
}

void Content::setHint (const juce::String& text)
{
    if (std::exchange (hint, text) != text)
        repaint (0, 516, getWidth(), 28);
}

void Content::mouseEnter (const juce::MouseEvent& e)
{
    if (e.eventComponent != &grid && e.eventComponent != &circle)
        setHint (e.eventComponent->getProperties()["hint"].toString());
}

void Content::showPresets()
{
    juce::PopupMenu menu;
    menu.setLookAndFeel (&getLookAndFeel());
    for (size_t i = 0; i < presets().size(); ++i)
    {
        const auto& preset = presets()[i];
        menu.addItem ((int) i + 1, utf8 (preset.name) + (preset.bpm > 0 ? "  (" + juce::String (preset.bpm) + " BPM)" : juce::String()),
                      true, (int) i == shared.view.preset);
    }
    menu.showMenuAsync (juce::PopupMenu::Options().withTargetComponent (presetButton),
        [safe = juce::Component::SafePointer<Content> (this)] (int result)
        {
            if (safe != nullptr && result > 0)
                safe->shared.processor.loadPreset (result - 1);
        });
}

void Content::paint (juce::Graphics& g)
{
    const auto& preset = presets()[(size_t) shared.view.preset];
    g.setColour (colours::white);
    g.setFont (font (Weight::title, 44.0f));
    g.drawText (utf8 (preset.name), 26, 10, 560, 52, juce::Justification::centredLeft, false);

    juce::StringArray info;
    if (shared.view.bpm > 0) info.add ("FL va a " + juce::String (shared.view.bpm) + " BPM");
    if (preset.bpm > 0)      info.add ("este ritmo se toca a " + juce::String (preset.bpm));
    if (shared.view.edited)  info.add ("editado");
    g.setColour (colours::dim);
    g.setFont (font (Weight::semibold, 17.0f));
    g.drawText (info.joinIntoString ("   /   "), 26, 62, 560, 22, juce::Justification::centredLeft, false);

    g.setColour (colours::panel);
    g.fillRoundedRectangle (440.0f, 236.0f, 494.0f, 128.0f, 12.0f);
    g.fillRoundedRectangle (440.0f, 376.0f, 494.0f, 136.0f, 12.0f);

    g.setColour (hint.isEmpty() ? colours::faint.brighter (0.3f) : colours::white.withAlpha (0.85f));
    g.setFont (font (Weight::semibold, 15.0f));
    g.drawText (hint.isEmpty() ? utf8 ("PROGRÁMALO ASÍ") : hint, 26, 518, getWidth() - 52, 24, juce::Justification::centred, true);
}

void Content::resized()
{
    preview.setBounds (650, 24, 116, 40);
    run.setBounds (776, 24, 158, 40);
    tabs.setBounds (22, 96, width - 44, 28);
    circle.setBounds (26, 130, 396, 386);
    card.setBounds (440, 134, 494, 90);

    // Cada panel tiene cuatro perillas en las mismas columnas.
    std::array<int, numTracks + 1> column {};
    for (auto* k : knobs)
        if (k->tab >= 0)
            k->setBounds (452 + 118 * column[(size_t) k->tab]++, 246, 116, 110);

    knobs[knobs.size() - 2]->setBounds (452, 390, 100, 110);
    knobs[knobs.size() - 1]->setBounds (554, 390, 100, 110);
    presetButton.setBounds (668, 390, 252, 34);
    sound.setBounds (668, 430, 122, 34);
    midi.setBounds (798, 430, 122, 34);
    midiDrag.setBounds (668, 470, 252, 34);

    grid.setBounds (26, 544, width - 52, 144);
}
} // namespace rueda

//==============================================================================
RuedaEditor::RuedaEditor (RuedaProcessor& p) : AudioProcessorEditor (p), ruedaProcessor (p), content (p)
{
    using rueda::Content;
    setLookAndFeel (&theme);
    setOpaque (true);
    addAndMakeVisible (content);
    const float scale = p.uiScale.load();
    setResizable (true, true);
    setResizeLimits (Content::width * 7 / 10, Content::height * 7 / 10, Content::width * 2, Content::height * 2);
    getConstrainer()->setFixedAspectRatio ((double) Content::width / Content::height);
    setSize (juce::roundToInt (Content::width * scale), juce::roundToInt (Content::height * scale));
    startTimerHz (60);
}

RuedaEditor::~RuedaEditor() { setLookAndFeel (nullptr); }

void RuedaEditor::paint (juce::Graphics& g) { g.fillAll (rueda::colours::background); }

void RuedaEditor::resized()
{
    const float scale = (float) getWidth() / (float) rueda::Content::width;
    content.setTransform (juce::AffineTransform::scale (scale));
    ruedaProcessor.uiScale.store (scale);
}
