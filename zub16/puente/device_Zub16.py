# name=Zub16
# url=https://alexzubmc-dev.github.io/pa7-chacarita-maqueta/zub16/
# Manda a la app Zub16 lo que hay en el proyecto: tempo, canales, pasos, mixer y ventanas.
# Solo lee. No cambia nada del proyecto.
import channels
import device
import general
import mixer
import patterns
import transport
import ui

PARTE = 200      # letras por mensaje
CADA = 12        # vueltas de OnIdle entre lecturas (OnIdle corre cada unos 20 ms)
LATIDO = 200     # vueltas sin cambios antes de volver a mandar todo
ultimo = ''
vuelta = 0
cuenta = 0
quieto = 0


def texto(s):
    """Texto entre comillas, solo ASCII, listo para JSON."""
    r = ''
    for c in str(s):
        n = ord(c)
        if c == '"' or c == '\\':
            r += '\\' + c
        elif 32 <= n < 127:
            r += c
        elif n > 0xFFFF:
            r += '?'
        else:
            r += '\\u%04x' % n
    return '"' + r + '"'


def seguro(f, *a):
    """Si una funcion no existe o falla en esta version, sigue con 0."""
    try:
        return f(*a)
    except Exception:
        return 0


def num(x):
    try:
        return '%g' % round(float(x), 3)
    except Exception:
        return '0'


def estado():
    chs = []
    for i in range(min(int(seguro(channels.channelCount)), 48)):
        pasos = ''.join('1' if seguro(channels.getGridBit, i, p) else '0' for p in range(64)).rstrip('0')
        chs.append('{"n":%s,"st":"%s","v":%s,"p":%s,"mu":%d,"fx":%s}' % (
            texto(seguro(channels.getChannelName, i)), pasos,
            num(seguro(channels.getChannelVolume, i)), num(seguro(channels.getChannelPan, i)),
            1 if seguro(channels.isChannelMuted, i) else 0, num(seguro(channels.getTargetFxTrack, i))))
    pistas = []
    for i in range(17):
        pistas.append('{"n":%s,"v":%s,"p":%s,"m":%d}' % (
            texto(seguro(mixer.getTrackName, i)), num(seguro(mixer.getTrackVolume, i)),
            num(seguro(mixer.getTrackPan, i)), 1 if seguro(mixer.isTrackMuted, i) else 0))
    pat = seguro(patterns.patternNumber)
    ventanas = ','.join('1' if seguro(ui.getVisible, k) else '0' for k in range(5))
    return '{"bpm":%s,"modo":%d,"toca":%d,"met":%d,"pat":%d,"np":%d,"pn":%s,"win":[%s],"ch":[%s],"mx":[%s]}' % (
        num(seguro(mixer.getCurrentTempo)), seguro(transport.getLoopMode), 1 if seguro(transport.isPlaying) else 0,
        1 if seguro(general.getUseMetronome) else 0, pat, seguro(patterns.patternCount),
        texto(seguro(patterns.getPatternName, pat)), ventanas, ','.join(chs), ','.join(pistas))


def manda(t):
    global vuelta
    vuelta = (vuelta + 1) % 128
    trozos = [t[i:i + PARTE] for i in range(0, len(t), PARTE)]
    if len(trozos) > 127:
        return
    for i, x in enumerate(trozos):
        device.midiOutSysex(bytes([0xF0, 0x7D, 0x5A, i, len(trozos), vuelta]) + x.encode('ascii') + bytes([0xF7]))


def OnInit():
    global ultimo
    ultimo = ''
    ui.setHintMsg('Zub16 conectado')


def OnIdle():
    global ultimo, cuenta, quieto
    cuenta += 1
    if cuenta % CADA:
        return
    if not device.isMidiOutAssigned():
        return
    t = estado()
    quieto += CADA
    if t != ultimo or quieto >= LATIDO:
        ultimo = t
        quieto = 0
        manda(t)


def OnSysEx(event):
    # el puerto virtual devuelve lo que mandamos: se ignora
    event.handled = True


def OnMidiMsg(event):
    event.handled = False
