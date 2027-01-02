"""Готовит ролик к рендеру: проверяет файл данных, озвучивает текст, считает тайминги.

Запуск:  python scripts/prepare.py videos/000-test.json [--engine auto|edge|piper|qwen|none]
Итог:    public/generated/*.wav и build/props.json (его читает Remotion).
"""
import argparse
import asyncio
import json
import shutil
import subprocess
import sys
import time
import wave
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
AUDIO = ROOT / "public" / "generated"
BUILD = ROOT / "build"
VOICES = BUILD / "piper"

ALLOWED = {
    "format": {"vertical", "horizontal", "square"},
    "theme": {"space", "home"},
    "shot": {"dying", "flashback", "charge", "sprint", "lecture", "toaster", "pillow", "dark",
             "fourteen", "inside", "rounds", "magnets", "coldair", "milkdoor", "midnight", "fifteen", "card",
             *(f"{hero}-{name}" for hero, names in {
                 "tony": "hello dial stare fork crumbs people morning said",
                 "mike": "hello show done lava stir second soup people wifi",
                 "rowan": "hello freeze cabinet restart alive thanks people slow",
                 "walter": "hello fan tabs crumbs update blanket photos people night",
                 "bella": "hello promise slap snooze phone far people socks",
                 "kevin": "box crumb fridge friends wanda rug stuck sock found night",
                 "steve": "toast hello false towel weak cold chirp sleep next",
                 "greta": "hanger january shirts prison wheel gym wait kevin next",
                 "dolores": "calm click look bubbles pop quiet forget tea next",
                 "vincent": "hello honest flex myth hand front people next",
                 "otis": "press hello count shaft silence cables down all",
                 "alive": "bella phil frida tony mike dolores steve rowan walter wanda greta vincent kevin otis freeze owner",
                 "rules": "hi psst beep charge otis one two wrote phil box dark can map gasp verdict under wanda eyes decide recap",
                 "witness": "saw who remy funeral speech court what that drunk know fade dead battery smile recap bridge steve bella human innocent why eleven seal hair stay night interview",
                 "wanda": "hello stuff pockets sock lamp tuesday people closed",
             }.items() for name in names.split())},
    "engine": {"auto", "edge", "piper", "qwen", "none"},
    "background": {"planet", "clouds", "ocean", "stars"},
    "planet": {"jupiter", "saturn", "earth", "mars", "moon", "neptune", "sun"},
    "camera": {"push", "pull", "orbit", "rise", "shake", "still"},
    "character": {"astronaut", "rocket", "satellite", "probe"},
    "pose": {"float", "wave", "fall", "squash"},
    "face": {"happy", "surprised", "scared"},
}
LEAD, TAIL = 0.15, 0.3  # паузы до и после фразы, сек


def check(kind, value, where):
    if value not in ALLOWED[kind]:
        sys.exit(f"Ошибка в {where}: «{value}». Можно: {', '.join(sorted(ALLOWED[kind]))}")


def validate(video):
    if not video.get("scenes"):
        sys.exit("Ошибка: в файле нет сцен (scenes)")
    check("format", video.setdefault("format", "vertical"), "format")
    check("theme", video.setdefault("theme", "space"), "theme")
    video.setdefault("fps", 30)
    video.setdefault("title", "")
    video.setdefault("music", True)
    check("engine", video.setdefault("voice", {}).setdefault("engine", "auto"), "voice.engine")
    speed = video["voice"].setdefault("speed", 0.88)
    if not isinstance(speed, (int, float)) or not 0.5 <= speed <= 1.5:
        sys.exit("Ошибка: voice.speed должен быть числом от 0.5 до 1.5")
    if video["theme"] == "home":
        cast = json.loads((ROOT / "cast.json").read_text(encoding="utf-8"))
        for i, scene in enumerate(video["scenes"], 1):
            check("shot", scene.get("shot"), f"сцена {i}, shot")
            for line in scene.setdefault("lines", []):
                if line.get("who") not in cast or not line.get("text", "").strip():
                    sys.exit(f"Ошибка, сцена {i}: у реплики нужны text и who, герой из cast.json")
        return
    for i, scene in enumerate(video["scenes"], 1):
        where = f"сцена {i}"
        scene.setdefault("text", "")
        if not scene["text"].strip() and not scene.get("seconds"):
            sys.exit(f"Ошибка, {where}: нужен text или seconds")
        bg = scene.setdefault("background", {"type": "stars"})
        check("background", bg.get("type"), f"{where}, background.type")
        check("planet", bg.setdefault("planet", "jupiter"), f"{where}, background.planet")
        check("camera", scene.setdefault("camera", "push"), f"{where}, camera")
        char = scene.get("character")
        if char:
            check("character", char.get("type"), f"{where}, character.type")
            check("pose", char.setdefault("pose", "float"), f"{where}, character.pose")
            check("face", char.setdefault("face", "happy"), f"{where}, character.face")


def run(*cmd, **kw):
    subprocess.run([str(c) for c in cmd], check=True, **kw)


def ffmpeg():
    """Системный ffmpeg, а если его нет, готовый из pip (так на сервере быстрее, чем через apt)."""
    found = shutil.which("ffmpeg")
    if not found:
        import imageio_ffmpeg
        found = imageio_ffmpeg.get_ffmpeg_exe()
    return found


def duration(path):
    with wave.open(str(path)) as f:
        return f.getnframes() / f.getframerate()


def polish(src, dst, tempo=1):
    """Обрезает тишину в конце, выравнивает громкость и при необходимости меняет темп."""
    run(ffmpeg(), "-v", "error", "-y", "-i", src, "-af",
        "areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse,"
        f"atempo={tempo},"
        "loudnorm=I=-15:TP=-1.5:LRA=11", "-ar", "48000", "-ac", "1", dst)


def estimate_words(text, start, end):
    """Раскладывает слова по времени пропорционально длине."""
    words = text.split()
    weights = [len(w) + 2 + (4 if w[-1] in ".!?…" else 2 if w[-1] in ",:;—" else 0) for w in words]
    total, pos, result = sum(weights) or 1, start, []
    for word, weight in zip(words, weights):
        step = (end - start) * weight / total
        result.append({"text": word, "start": round(pos, 3), "end": round(pos + step, 3)})
        pos += step
    return result


async def edge_line(text, voice, dst):
    import edge_tts
    marks = []
    with open(dst, "wb") as f:
        talk = edge_tts.Communicate(text, voice.get("name", "ru-RU-DmitryNeural"),
                                    rate=f"{(voice['speed'] - 1) * 100:+.0f}%", boundary="WordBoundary")
        async for chunk in talk.stream():
            if chunk["type"] == "audio":
                f.write(chunk["data"])
            elif chunk["type"] == "WordBoundary":
                marks.append((chunk["offset"] / 1e7, (chunk["offset"] + chunk["duration"]) / 1e7))
    return marks


def say_edge(text, voice, raw):
    for attempt in range(8):  # связь рвётся часто, но обычно не каждый раз
        try:
            return asyncio.run(asyncio.wait_for(edge_line(text, voice, raw), 60))
        except Exception as err:  # сервис неофициальный, ошибки бывают любые
            print(f"Edge-TTS, попытка {attempt + 1}: {type(err).__name__}: {err}", flush=True)
            if attempt == 7:
                raise
            time.sleep(3)


def say_piper(text, voice, raw):
    model = voice.get("backup", "ru_RU-dmitri-medium")
    VOICES.mkdir(parents=True, exist_ok=True)
    if not (VOICES / f"{model}.onnx").exists():
        run(sys.executable, "-m", "piper_tts.download_voices", model, "--data-dir", VOICES)
    run(sys.executable, "-m", "piper_tts", "-m", model, "--data-dir", VOICES,
        "--length-scale", round(1 / voice["speed"], 3), "-f", raw, input=text.encode())
    return []


def say_qwen(text, voice, raw):
    from qwen_voice import say
    name = voice.get("name", "rasskazchik")
    if not (ROOT / "voices" / f"{name}.wav").exists():
        sys.exit(f"Ошибка: нет образца голоса voices/{name}.wav")
    return say(text, name, raw, ROOT / "voice-cache")


def voice_all(scenes, voice, engine):
    speak = {"edge": say_edge, "piper": say_piper, "qwen": say_qwen}[engine]
    for i, scene in enumerate(scenes):
        text = scene["text"].strip()
        if not text:
            continue
        raw = BUILD / f"raw-{i}.{'mp3' if engine == 'edge' else 'wav'}"
        marks = speak(scene.get("say", text), voice, raw)
        name = f"voice-{i}.wav"
        tempo = voice["speed"] if engine == "qwen" else 1  # Edge и Piper меняют темп сами
        polish(raw, AUDIO / name, tempo)
        marks = [(a / tempo, min(b / tempo, 1e6)) for a, b in marks]
        length = duration(AUDIO / name)
        if length < 0.2:
            raise RuntimeError(f"пустая озвучка в сцене {i + 1}")
        words = estimate_words(text, 0, length)
        if len(marks) == len(words):
            words = [{"text": w["text"], "start": a, "end": b} for w, (a, b) in zip(words, marks)]
        scene.update(audio=f"generated/{name}", words=words, voiceSeconds=length)


def voice_silent(scenes):
    for scene in scenes:
        text = scene["text"].strip()
        length = max(1.5, len(text) / 15) if text else 0
        scene.update(words=estimate_words(text, 0, length), voiceSeconds=length)
        scene.pop("audio", None)


def make_music(seconds, dst):
    """Тихий космический фон, синтезируется здесь же: вопросов с авторскими правами нет."""
    notes = [55, 82.41, 110, 164.81, 196, 246.94]
    tones = "+".join(f"{0.12 / (1 + k * .35):.3f}*sin(2*PI*{f}*t)*(0.6+0.4*sin(2*PI*{0.05 + 0.03 * k:.2f}*t+{k}))"
                     for k, f in enumerate(notes))
    fade = max(0.1, seconds - 1.2)
    run(ffmpeg(), "-v", "error", "-y", "-f", "lavfi", "-i", f"aevalsrc='{tones}':s=48000:d={seconds}",
        "-af", f"aecho=0.8:0.7:400|900:0.35|0.25,lowpass=f=1400,afade=t=in:d=0.8,afade=t=out:st={fade}:d=1.2",
        "-t", str(seconds), dst)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("video")
    ap.add_argument("--part", choices=["part1", "part2", "full"], help="версия серии: сцены с этим именем в parts")
    ap.add_argument("--engine", choices=sorted(ALLOWED["engine"]))
    args = ap.parse_args()

    try:
        video = json.loads(Path(args.video).read_text(encoding="utf-8"))
    except json.JSONDecodeError as err:
        sys.exit(f"Ошибка в {args.video}, строка {err.lineno}: {err.msg}")
    if args.part:
        video["scenes"] = [s for s in video["scenes"] if args.part in s.get("parts", [args.part])]
    validate(video)

    shutil.rmtree(AUDIO, ignore_errors=True)
    AUDIO.mkdir(parents=True)
    BUILD.mkdir(exist_ok=True)

    scenes, voice = video["scenes"], video["voice"]
    engine = args.engine or voice["engine"]
    if video["theme"] == "home":
        from lines import prepare_lines
        from sound import soundtrack
        prepare_lines(video, engine == "none", AUDIO, BUILD, ROOT)
        soundtrack(video, AUDIO / "music.wav")
        video.update(voiceDelay=0, musicFile="generated/music.wav")
        return finish(video, engine, sum(s["frames"] for s in scenes))
    if engine == "none":
        voice_silent(scenes)
    elif engine == "auto":
        try:
            voice_all(scenes, voice, "edge")
            engine = "edge"
        except Exception:
            print("::warning::Edge-TTS недоступен, весь ролик озвучен запасным голосом Piper", flush=True)
            voice_all(scenes, voice, "piper")
            engine = "piper"
    else:
        voice_all(scenes, voice, engine)

    fps, total = video["fps"], 0
    for scene in scenes:
        for w in scene["words"]:
            w["start"], w["end"] = round(w["start"] + LEAD, 3), round(w["end"] + LEAD, 3)
        seconds = max(scene.get("seconds", 0), LEAD + scene["voiceSeconds"] + TAIL)
        scene["frames"] = max(1, round(seconds * fps))
        total += scene["frames"]
    video["voiceDelay"] = LEAD
    if video["music"]:
        make_music(total / fps, AUDIO / "music.wav")
        video["musicFile"] = "generated/music.wav"
    finish(video, engine, total)


def finish(video, engine, total):
    fps, scenes = video["fps"], video["scenes"]
    (BUILD / "props.json").write_text(json.dumps({"video": video}, ensure_ascii=False, indent=1), encoding="utf-8")
    (BUILD / "engine.txt").write_text(engine)
    print(f"Готово: голос {engine}, длительность {total / fps:.1f} с, сцен {len(scenes)}")


if __name__ == "__main__":
    main()
