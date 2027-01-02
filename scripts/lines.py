"""Диалоги: озвучка реплик героев из cast.json, движение губ и время каждой реплики."""
import json
import re
import wave

import numpy as np

RATE = 48000
# Голос робота: у каждого куска звука обнуляется фаза, поэтому он гудит на одной ноте
ROBOT = ",afftfilt=real='hypot(re,im)*sin(0)':imag='hypot(re,im)*cos(0)':win_size=512:overlap=0.75"


def read(path):
    with wave.open(str(path)) as f:
        return np.frombuffer(f.readframes(f.getnframes()), np.int16).astype(np.float64) / 32768


def write(path, audio, channels=1):
    with wave.open(str(path), "wb") as f:
        f.setnchannels(channels)
        f.setsampwidth(2)
        f.setframerate(RATE)
        f.writeframes((np.clip(audio, -1, 1) * 32767).astype(np.int16).tobytes())


def loudness(audio, step):
    """Громкость (RMS) по шагам."""
    n = max(1, int(np.ceil(len(audio) / step)))
    padded = np.pad(audio, (0, n * step - len(audio)))
    return np.sqrt((padded.reshape(n, step) ** 2).mean(axis=1))


def clean(audio, marks, cut, gain):
    """Убирает тишину по краям, обрывает последнее слово (cut секунд от его начала), выравнивает громкость."""
    if cut and marks:
        end = int((marks[-1][0] + cut) * RATE)
        audio = audio[:end].copy()
        fade = int(0.02 * RATE)
        audio[-fade:] *= np.linspace(1, 0, fade)
    step = RATE // 100
    level = loudness(audio, step)
    loud = np.flatnonzero(level > max(0.004, level.max() * 0.03))
    first = max(0, loud[0] - 3) * step
    last = len(audio) if cut else min(len(level), loud[-1] + 8) * step
    audio = audio[first:last]
    level = loudness(audio, step)
    speech = np.sqrt((level[level > level.max() * 0.15] ** 2).mean())
    audio = audio * (0.22 * gain / speech)
    audio = np.where(np.abs(audio) > 0.6, np.sign(audio) * (0.6 + 0.35 * np.tanh((np.abs(audio) - 0.6) / 0.35)), audio)
    shift = first / RATE
    return audio, [(max(0, a - shift), max(0, b - shift)) for a, b in marks]


# Рот по буквам: M закрыт, F зубы на губе, O круглый, A широко открыт, E растянут, e чуть открыт
SOUNDS = [(r"[mbp]", "M"), (r"[fv]", "F"), (r"oo|ou|ow|o|u|w", "O"), (r"a", "A"), (r"ee|ea|i|e|y", "E"), (r"[a-z]", "e")]


def shapes(word):
    word, out = re.sub(r"[^a-z]", "", word.lower()), []
    word = re.sub(r"(?<=[^aeiou])e$", "", word)  # немая e
    while word:
        for pattern, shape in SOUNDS:
            hit = re.match(pattern, word)
            if hit:
                out += [shape] * (2 if shape in "AOE" else 1)
                word = word[hit.end():]
                break
    return out or ["e"]


def mouth(words, length, fps, audio=None):
    """Строка, где каждому кадру соответствует форма рта; X значит рот отдыхает."""
    frames = ["X"] * (int(length * fps) + 1)
    for word in words:
        a, b = int(word["start"] * fps), max(int(word["start"] * fps) + 2, int(np.ceil(word["end"] * fps)))
        seq = shapes(word["text"])
        for i in range(a, min(b, len(frames))):
            frames[i] = seq[min(len(seq) - 1, (i - a) * len(seq) // (b - a))]
    if audio is not None:
        level = loudness(audio, RATE // fps)
        for i in range(len(frames)):
            here = level[i] / level.max() if i < len(level) else 0
            if here < 0.06:
                frames[i] = "X"
            elif frames[i] == "X":
                frames[i] = "e"
            elif frames[i] == "A" and here < 0.3:
                frames[i] = "e"
    return "".join(frames)


def spread(text, length):
    from prepare import estimate_words
    return estimate_words(text, 0, length)


def voice_line(line, hero, language, raw, polished, root):
    """Возвращает готовый звук и слова с временем."""
    from prepare import ffmpeg, run
    from qwen_voice import say_line
    voice = hero["voice"]
    marks = say_line(line.get("say", line["text"]), voice, line.get("style", ""), language, line["who"], raw, root / "voice-cache")
    pitch, tempo = voice.get("pitch", 1), voice.get("tempo", 1) * line.get("tempo", 1)
    run(ffmpeg(), "-v", "error", "-y", "-i", raw, "-af",
        f"aresample={RATE},asetrate={round(RATE * pitch)},aresample={RATE},atempo={tempo / pitch:.5f}" + (ROBOT if line.get("robot") else ""), "-ac", "1", polished)
    marks = [(a / tempo, b / tempo) for a, b in marks]
    audio, marks = clean(read(polished), marks, line.get("cut"), line.get("gain", 1))
    length = len(audio) / RATE
    texts = line["text"].split()
    if len(marks) == len(texts):
        words = [{"text": w, "start": a, "end": min(b, length)} for w, (a, b) in zip(texts, marks)]
    else:
        words = spread(line["text"], length)
    return audio, words


def dying(audio, words):
    """Садится батарейка: звук к концу всё медленнее и ниже."""
    n = len(audio)
    speed = np.interp(np.arange(n), [0, n * 0.3, n], [1, 0.82, 0.42])
    when = np.cumsum(1 / speed)  # на каком отсчёте нового звука окажется старый
    out = np.interp(np.arange(int(when[-1])), when, audio)
    tail = int(len(out) * 0.25)
    out[-tail:] *= np.linspace(1, 0.15, tail)
    for w in words:
        for key in ("start", "end"):
            w[key] = float(when[min(n - 1, int(w[key] * RATE))] / RATE)
    return out, words


def prepare_lines(video, silent, out, build, root):
    cast = json.loads((root / "cast.json").read_text(encoding="utf-8"))
    fps = video["fps"]
    for s, scene in enumerate(video["scenes"]):
        t, scene["words"] = 0, []
        for i, line in enumerate(scene["lines"]):
            t += line.get("gap", 0.2)
            if silent:
                length, audio = max(0.7, len(line["text"]) / 14), None
                words = spread(line["text"], length)
            else:
                audio, words = voice_line(line, cast[line["who"]], video["voice"].get("language", "English"),
                                          build / "raw.wav", build / "line.wav", root)
                if line.get("dying"):
                    audio, words = dying(audio, words)
                length = len(audio) / RATE
                write(out / f"line-{s}-{i}.wav", audio)
                line["audio"] = f"generated/line-{s}-{i}.wav"
            line.update(start=round(t, 3), end=round(t + length, 3), mouth=mouth(words, length, fps, audio))
            scene["words"] += [{"text": w["text"], "start": round(t + w["start"], 3), "end": round(t + w["end"], 3)} for w in words]
            t += length
        scene["frames"] = round((t + scene.get("tail", 0.4)) * fps)
    video["faces"] = [n for n in cast if (root / "public" / "faces" / n / "face-calm.png").exists()]


def missing(path, root):
    """Есть ли в ролике реплики без готового дубля в voices/takes (тогда серверу нужна нейросеть Qwen)."""
    from qwen_voice import TAKES, take_key
    video = json.loads(path.read_text(encoding="utf-8"))
    if video.get("voice", {}).get("engine") != "qwen":
        return False
    if video.get("theme") != "home":
        return True
    cast = json.loads((root / "cast.json").read_text(encoding="utf-8"))
    language = video["voice"].get("language", "English")
    return any(not (TAKES / f"{take_key(n.get('say', n['text']), cast[n['who']]['voice'], n.get('style', ''), language, n['who'])}.json").exists()
               for scene in video["scenes"] for n in scene["lines"])


if __name__ == "__main__":  # печатает yes, если хотя бы одному из роликов нужна запись новых реплик
    import sys
    from pathlib import Path
    ROOT = Path(__file__).resolve().parent.parent
    print("yes" if any(missing(Path(p), ROOT) for p in sys.argv[1:]) else "no")
