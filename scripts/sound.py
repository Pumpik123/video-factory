"""Музыка и звуковые эффекты для мультсериала. Всё синтезируется здесь, поэтому вопросов с правами нет.

В сцене:  "music": "sad|sneaky|run|happy|none",
          "sfx": [{"name": "zap", "line": 0, "at": "start|end", "shift": 0.2, "gain": 1}]
Без line время считается от начала сцены, при "at": "end" от её конца.
"""
import numpy as np

from lines import RATE, read, write

rng = np.random.default_rng(7)


def clock(seconds):
    return np.arange(int(seconds * RATE)) / RATE


def sweep(f0, f1, seconds, curve=1.0):
    t = clock(seconds)
    f = f0 + (f1 - f0) * (t / seconds) ** curve
    return np.sin(2 * np.pi * np.cumsum(f) / RATE)


def noise(seconds, low, high):
    """Шум в полосе частот."""
    n = int(seconds * RATE)
    spectrum = np.fft.rfft(rng.standard_normal(n))
    f = np.fft.rfftfreq(n, 1 / RATE)
    spectrum *= np.exp(-((np.log(np.maximum(f, 1)) - np.log((low * high) ** 0.5)) / np.log(high / low)) ** 2 * 2)
    out = np.fft.irfft(spectrum, n)
    return out / np.abs(out).max()


def fall(seconds, speed):
    return np.exp(-clock(seconds) * speed)


def bump(seconds):
    return np.sin(np.pi * clock(seconds) / seconds) ** 2


def layer(*parts):
    """Складывает звуки: (когда, звук)."""
    out = np.zeros(max(int(at * RATE) + len(x) for at, x in parts))
    for at, x in parts:
        out[int(at * RATE):int(at * RATE) + len(x)] += x
    return out


def beep(f, seconds=0.12):
    return sweep(f, f, seconds) * np.minimum(1, np.minimum(clock(seconds), seconds - clock(seconds)) * 200)


def note(midi, seconds, kind="pluck"):
    f, t = 440 * 2 ** ((midi - 69) / 12), clock(seconds)
    if kind == "pluck":  # пиццикато
        return sum(np.sin(2 * np.pi * f * k * t) / k ** 1.6 * np.exp(-t * (5 + 3 * k)) for k in (1, 2, 3, 4)) * np.minimum(1, t * 400)
    if kind == "bass":
        return (np.sin(2 * np.pi * f * t) + 0.4 * np.sin(4 * np.pi * f * t)) * np.exp(-t * 4) * np.minimum(1, t * 200)
    if kind == "bell":
        return (np.sin(2 * np.pi * f * t) + 0.35 * np.sin(2 * np.pi * f * 2.76 * t) * np.exp(-t * 6)) * np.exp(-t * 3) * np.minimum(1, t * 400)
    vibrato = 0.006 * np.sin(2 * np.pi * 5.2 * t) * np.minimum(1, t * 2)  # скрипка
    phase = 2 * np.pi * f * (t + np.cumsum(vibrato) / RATE)
    return sum(np.sin(phase * k) / k ** 1.3 for k in range(1, 7)) * np.minimum(1, t * 6) * np.minimum(1, (seconds - t) * 6) * 0.5


EFFECTS = {
    "lowbattery": lambda: layer((0, beep(880, .11)), (.16, beep(660, .11)), (.32, beep(440, .2))) * .5,
    "heart": lambda: layer((0, sweep(75, 45, .16) * fall(.16, 14)), (.24, sweep(65, 40, .18) * fall(.18, 14) * .7)),
    "swipe": lambda: noise(.16, 1500, 6000) * bump(.16) * .5,
    "tick": lambda: noise(.03, 2500, 7000) * fall(.03, 150) * .6,
    "whoosh": lambda: noise(.4, 300, 2500) * bump(.4) * .8,
    "sting": lambda: layer((0, note(50, .5, "violin")), (0, note(56, .5, "violin")), (0, sweep(70, 40, .5) * fall(.5, 6))) * .6,
    "scratch": lambda: noise(.3, 700, 4000) * (.5 + .5 * np.sign(np.sin(2 * np.pi * 14 * clock(.3)))) * fall(.3, 5) * .6,
    "plug": lambda: layer((0, noise(.05, 900, 5000) * fall(.05, 80)), (.05, sweep(240, 120, .09) * fall(.09, 30))),
    "zap": lambda: (noise(.7, 1500, 9000) * (rng.random(int(.7 * RATE) // 400 + 1).repeat(400)[:int(.7 * RATE)] > .45) * .5
                    + np.sign(sweep(110, 160, .7)) * .18) * fall(.7, 3.5),
    "power": lambda: layer(*[(i * .07, note(n, .6, "bell")) for i, n in enumerate((60, 64, 67, 72, 76, 79))]) * .45,
    "jump": lambda: sweep(240, 760, .22, .7) * bump(.22) * .5,
    "land": lambda: sweep(150, 55, .16) * fall(.16, 18),
    "steps": lambda: layer(*[(i * .115, noise(.05, 300, 1500) * fall(.05, 70) + .7 * sweep(170, 90, .05) * fall(.05, 50)) for i in range(17)]) * .5,
    "skid": lambda: (np.sign(sweep(1150, 620, .55)) * .12 + noise(.55, 900, 3500) * .35) * bump(.55),
    "pop": lambda: sweep(320, 900, .07) * bump(.07) * .8,
    "shield": lambda: layer((0, note(79, .9, "bell")), (.02, note(86, .9, "bell") * .6)) * .4,
    "wrong": lambda: layer((0, np.sign(beep(175, .16))), (.2, np.sign(beep(140, .3)))) * .16,
    "toast": lambda: layer((0, noise(.05, 700, 4000) * fall(.05, 60)), (.02, sweep(190, 420, .3) * np.sin(2 * np.pi * 21 * clock(.3)) * fall(.3, 9) * .8), (.03, note(91, .8, "bell") * .5)),
    "thump": lambda: layer((0, sweep(110, 35, .4) * fall(.4, 9)), (0, noise(.35, 100, 700) * fall(.35, 12) * .8)),
    "fan": lambda: noise(1.6, 180, 700) * (.7 + .3 * np.sin(2 * np.pi * 23 * clock(1.6))) * bump(1.6) ** .4 * .25,
    "drop": lambda: sweep(1300, 260, .75) * bump(.75) * .3,
    "crickets": lambda: layer(*[(b * .75 + i * .05, beep(4300, .03) * .5) for b in range(5) for i in range(3)]) * .16,
    "blink": lambda: layer((0, note(84, .15)), (.09, note(79, .15))) * .4,
    "off": lambda: sweep(700, 90, .35) * fall(.35, 7) * .5,
    "ding": lambda: layer((0, note(88, 1.3, "bell")), (0, note(95, 1.3, "bell") * .4)) * .55,
    "click": lambda: layer((0, noise(.02, 1800, 6000) * fall(.02, 200)), (.015, sweep(420, 260, .03) * fall(.03, 90))) * .55,
    "fire": lambda: (noise(2.4, 200, 1400) * .22 + noise(2.4, 2000, 7000) * (rng.random(int(2.4 * RATE) // 300 + 1).repeat(300)[:int(2.4 * RATE)] > .93) * .5) * bump(2.4) ** .3 * .6,
    "crumble": lambda: noise(1.5, 1200, 6000) * (rng.random(int(1.5 * RATE) // 500 + 1).repeat(500)[:int(1.5 * RATE)] > .55) * bump(1.5) ** .5 * .32,
    "hum": lambda: (sweep(58, 58, 2.2) * .5 + sweep(116, 116, 2.2) * .35 + noise(2.2, 90, 300) * .2) * bump(2.2) ** .4 * .6,
    "tense": lambda: layer(*[(i * .5, note(33 + i % 2, .55, "bass")) for i in range(5)]) * .7,
    "alarm": lambda: (sweep(2350, 2350, 1.1) * .4 + sweep(3120, 3120, 1.1) * .3) * (.55 + .45 * np.sign(np.sin(2 * np.pi * 24 * clock(1.1)))) * bump(1.1) ** .3 * .45,
    "splat": lambda: layer((0, noise(.28, 250, 1800) * fall(.28, 14)), (.02, sweep(300, 70, .2) * fall(.2, 14) * .8), (.16, noise(.1, 600, 2500) * fall(.1, 40) * .5)),
    "bubbles": lambda: layer(*[(i * .11, sweep(380 + (i * 137) % 420, 760 + (i * 211) % 500, .08) * bump(.08)) for i in range(12)]) * .28,
    "jet": lambda: (noise(3.2, 250, 1800) * .5 + sweep(140, 420, 3.2) * .2) * np.minimum(1, clock(3.2) / 1.2) * np.minimum(1, (3.2 - clock(3.2)) * 3) * .6,
    "creak": lambda: np.sign(sweep(95, 210, .6)) * noise(.6, 500, 2200) * bump(.6) * .55,
    "ratchet": lambda: layer(*[(i * .075, noise(.02, 1500, 5000) * fall(.02, 160)) for i in range(9)]) * .5,
    "glitch": lambda: np.sign(np.sin(2 * np.pi * (300 + 900 * rng.random(int(.5 * RATE) // 1600 + 1)).repeat(1600)[:int(.5 * RATE)] * clock(.5))) * bump(.5) ** .3 * .13,
    "fanfare": lambda: layer(*[(at, note(n, .5, "violin")) for at, n in ((0, 67), (.13, 67), (.26, 72), (.26, 76))]) * .4,
    "chop": lambda: layer((0, noise(.05, 600, 3500) * fall(.05, 70)), (0, sweep(210, 110, .07) * fall(.07, 40))) * .8,
    # холодильник
    "door": lambda: layer((0, noise(.06, 500, 3000) * fall(.06, 50) * .8), (.03, noise(.3, 250, 1600) * bump(.3) * .5), (.08, note(83, .5, "bell") * .12)),
    "slam": lambda: layer((0, sweep(130, 38, .3) * fall(.3, 11)), (0, noise(.12, 200, 2500) * fall(.12, 35)), (.06, layer(*[(i * .045, note(92 + i % 3, .1) * .25) for i in range(5)]))),
    "stick": lambda: layer((0, noise(.03, 1200, 6000) * fall(.03, 130)), (0, sweep(420, 210, .07) * fall(.07, 45) * .8)) * .8,
    "fridge-hum": lambda: (np.sin(2 * np.pi * 60 * clock(2.2)) + .6 * np.sin(2 * np.pi * 120 * clock(2.2)) + .35 * np.sin(2 * np.pi * 240 * clock(2.2))) * (.75 + .25 * np.sin(2 * np.pi * 7 * clock(2.2))) * bump(2.2) ** .3 * .4,
    "creep": lambda: layer(*[(i * .34, sweep(210 + 30 * (i % 2), 260 + 40 * (i % 2), .16) * bump(.16) * (.6 + .4 * np.sign(np.sin(2 * np.pi * 38 * clock(.16)))) * .35) for i in range(3)]),
    "chill": lambda: layer((0, noise(1.4, 700, 3500) * bump(1.4) * .35), *[(.1 + i * .13, note((91, 95, 98, 103, 98, 107)[i], .5, "bell") * .13) for i in range(6)]),
    "bubble": lambda: layer(*[(i * .17, sweep(170 + 40 * (i % 3), 430 + 60 * (i % 2), .11) * bump(.11) * .5) for i in range(6)]),
    "fridge-ding": lambda: layer((0, note(88, 1.4, "bell")), (0, note(100, .7, "bell") * .3)) * .8,
    # пылесос
    "vacuum": lambda: noise(1.8, 500, 3000) * .55 * np.minimum(1, clock(1.8) * 5) * np.minimum(1, (1.8 - clock(1.8)) * 3) * .28,
    "beepscan": lambda: layer(*[(i * .16, beep(1250 + 160 * i, .07)) for i in range(5)]) * .22,
    "chirp": lambda: beep(3100, .09) * .45,
    # будильник: молоточек бьёт по двум чашкам
    "ring": lambda: layer(*[(i * .045, note(93 + 3 * (i % 2), .22, "bell")) for i in range(11)]) * .3,
    # чайник
    "whistle": lambda: (sweep(1500, 2700, 1.2, .5) * .5 + noise(1.2, 2000, 7000) * .5) * (.85 + .15 * np.sin(2 * np.pi * 11 * clock(1.2))) * bump(1.2) ** .4 * .35,
    "crackle": lambda: layer(*[(rng.random() * 1.1, sweep(500 + 700 * rng.random(), 160, .05) * fall(.05, 60)) for _ in range(46)]) * .3,
    "pour": lambda: noise(1.8, 500, 3500) * (.7 + .3 * np.sin(2 * np.pi * 9 * clock(1.8))) * bump(1.8) ** .4 * .3,
}


def tune(kind, seconds):
    """Короткая музыкальная тема нужной длины."""
    out = np.zeros(int((seconds + 2) * RATE))

    def put(at, x, gain):
        i = int(at * RATE)
        if at < seconds and i < len(out):
            x = x[:len(out) - i]
            out[i:i + len(x)] += x * gain

    if kind == "sad":  # похоронная скрипка
        beat = 0.62
        for i, (n, length) in enumerate([(69, 2), (67, 1), (65, 2), (64, 1), (62, 3), (65, 2), (64, 1), (61, 3)]):
            at = sum(x for _, x in [(69, 2), (67, 1), (65, 2), (64, 1), (62, 3), (65, 2), (64, 1), (61, 3)][:i]) * beat
            put(at, note(n, length * beat + .1, "violin"), .2)
        for i in range(int(seconds / (beat * 3)) + 1):
            for n in ((38, 53, 57), (36, 55, 58))[i % 2]:
                put(i * beat * 3, note(n, 2, "bass"), .22)
    elif kind in ("sneaky", "happy", "run"):
        beat = {"sneaky": .27, "happy": .23, "run": .165}[kind]
        roots = {"sneaky": (45, 45, 50, 40), "happy": (48, 53, 55, 48), "run": (48, 51, 53, 55)}[kind]
        steps = {"sneaky": (0, None, 12, None, 15, 14, 12, None), "happy": (12, 16, 19, 16, 24, None, 19, None),
                 "run": (12, 12, 19, 12, 22, 19, 17, 15)}[kind]
        for i in range(int(seconds / beat) + 1):
            root, k = roots[i // 8 % 4], i % 8
            if k % 4 == 0 or (kind == "run" and k % 2 == 0):
                put(i * beat, note(root - 12 + (7 if k == 4 else 0), .5, "bass"), .5)
            if steps[k] is not None:
                put(i * beat, note(root + steps[k] + 12, .5), .26)
            if k % 2 == 1:
                put(i * beat, noise(.04, 5000, 11000) * fall(.04, 110), .07)
    return out


def soundtrack(video, dst):
    fps, total = video["fps"], sum(s["frames"] for s in video["scenes"])
    n = int(total / fps * RATE)
    music, effects, voice = np.zeros(n + 4 * RATE), np.zeros(n + 4 * RATE), np.zeros(n + 4 * RATE)
    start = 0
    scenes = video["scenes"]
    for number, scene in enumerate(scenes):
        length = scene["frames"] / fps
        kind = scene.get("music", "none")
        # flow: тема не начинается заново на каждой склейке, а тянется через соседние сцены
        joined = video.get("flow") and number and scenes[number - 1].get("music", "none") == kind
        if kind != "none" and video["music"] and not joined:
            for after in scenes[number + 1:] if video.get("flow") else []:
                if after.get("music", "none") != kind:
                    break
                length += after["frames"] / fps
            part = tune(kind, length)[:int((length + .25) * RATE)]
            fade = int(.25 * RATE)
            part[-fade:] *= np.linspace(1, 0, fade)
            i = int(start * RATE)
            music[i:i + len(part)] += part
        length = scene["frames"] / fps
        for cue in scene.get("sfx", []):
            if cue["name"] not in EFFECTS:
                raise SystemExit(f"Нет такого звука: {cue['name']}. Есть: {', '.join(EFFECTS)}")
            line = scene["lines"][cue["line"]] if "line" in cue else {"start": 0, "end": length}
            at = max(0, start + line[cue.get("at", "start")] + cue.get("shift", 0))
            x = EFFECTS[cue["name"]]() * cue.get("gain", 1)
            i = int(at * RATE)
            x = x[:len(effects) - i]
            effects[i:i + len(x)] += x
        for line in scene["lines"]:
            i, j = int((start + line["start"]) * RATE), int((start + line["end"]) * RATE)
            voice[i:j] = 1
        start += length
    # Под голосом музыка становится тише
    width = int(.12 * RATE)
    voice = np.convolve(voice[::48], np.ones(width // 48) / (width // 48), "same").repeat(48)[:len(music)]
    music *= float(video["music"])  # true = 1, 0.5 = вдвое тише
    duck = video.get("duck")  # доля, на которую музыка и звуки стихают под голосом; без неё 54 % и 33 %
    mix = music * .5 * (1 - (.54 if duck is None else duck) * voice) + effects * .42 * (1 - (1 / 3 if duck is None else duck) * voice)
    mix = np.tanh(mix[:n] * 1.1)
    tail = int(.15 * RATE)
    mix[-tail:] *= np.linspace(1, 0, tail)
    write(dst, mix)
