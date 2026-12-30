"""Записывает короткие образцы бесплатных голосов, чтобы выбрать на слух.

Запуск: python scripts/voice_samples.py edge|light|qwen-ready|qwen-design
"""
import subprocess
import sys
import time
from pathlib import Path

TEXT = "На Юпитер нельзя приземлиться. Там просто нет земли. Но что будет, если всё-таки прыгнуть?"
OUT = Path("samples")
OUT.mkdir(exist_ok=True)


def finish(raw, name, tempo=1.0):
    dst = OUT / f"{name}.mp3"
    subprocess.run([ffmpeg(), "-v", "error", "-y", "-i", str(raw), "-af",
                    f"atempo={tempo},loudnorm=I=-15:TP=-1.5:LRA=11", "-ar", "48000", "-b:a", "160k", str(dst)], check=True)
    print("записан", dst, flush=True)


def ffmpeg():
    import imageio_ffmpeg
    return imageio_ffmpeg.get_ffmpeg_exe()


def attempt(name, make):
    start = time.time()
    try:
        make()
        print(f"{name}: {time.time() - start:.0f} с", flush=True)
    except Exception as err:
        print(f"::warning::{name}: {type(err).__name__}: {err}", flush=True)


def edge():
    voices = ["ru-RU-DmitryNeural", "ru-RU-SvetlanaNeural"]
    voices += [f"en-US-{n}MultilingualNeural" for n in ("Andrew", "Brian", "Ava", "Emma")]
    for voice in voices:
        name = "edge-" + voice.split("-")[2].replace("MultilingualNeural", "").replace("Neural", "").lower()

        def make():
            for left in (2, 1, 0):
                done = subprocess.run(["edge-tts", "--voice", voice, "--rate=-10%", "--text", TEXT,
                                       "--write-media", "raw.mp3"], timeout=60, capture_output=True, text=True)
                if done.returncode == 0:
                    return finish("raw.mp3", name)
                time.sleep(5 if left else 0)
            raise RuntimeError(done.stderr.strip().splitlines()[-1][:200])
        attempt(name, make)


def light():
    for voice in ("dmitri", "denis", "irina"):
        def piper():
            model = f"ru_RU-{voice}-medium"
            subprocess.run([sys.executable, "-m", "piper_tts.download_voices", model], check=True)
            subprocess.run([sys.executable, "-m", "piper_tts", "-m", model, "--length-scale", "1.15", "-f", "raw.wav"],
                           input=TEXT.encode(), check=True)
            finish("raw.wav", f"piper-{voice}")
        attempt(f"piper-{voice}", piper)

    import soundfile
    import torch
    from silero import silero_tts
    from silero_stress import load_accentor
    model = silero_tts(language="ru", speaker="v5_cis_base")[0]
    stressed = load_accentor()(TEXT)
    print("ударения:", stressed, "\nголоса:", model.speakers, flush=True)
    wanted = ("roman", "igor", "dmitriy", "ekaterina", "larisa", "alexandr", "marat")
    for speaker in [s for s in model.speakers if s.startswith("ru_") and s.endswith(wanted)]:
        def silero():
            audio = model.apply_tts(text=stressed, speaker=speaker, sample_rate=48000)
            soundfile.write("raw.wav", torch.as_tensor(audio).numpy(), 48000)
            finish("raw.wav", f"silero-{speaker[3:].replace('_', '-')}", 0.93)
        attempt(speaker, silero)


def qwen(kind):
    import soundfile
    import torch
    from qwen_tts import Qwen3TTSModel
    torch.manual_seed(7)
    model = Qwen3TTSModel.from_pretrained(f"Qwen/Qwen3-TTS-12Hz-1.7B-{kind}", device_map="cpu", dtype=torch.float32)
    style = "Speak Russian like a captivating science storyteller: warm, lively, unhurried, with natural pauses and a curious tone in the final question."
    if kind == "CustomVoice":
        jobs = {f"qwen-{s.lower()}": (model.generate_custom_voice, {"speaker": s, "instruct": style}) for s in ("Ryan", "Aiden", "Serena")}
    else:
        who = {
            "qwen-rasskazchik": "Native Russian male narrator, about 35 years old, warm rich baritone, no foreign accent. ",
            "qwen-rasskazchica": "Native Russian female narrator, about 30 years old, bright friendly voice, no foreign accent. ",
        }
        jobs = {n: (model.generate_voice_design, {"instruct": w + style}) for n, w in who.items()}
    for name, (generate, extra) in jobs.items():
        def make():
            wavs, rate = generate(text=TEXT, language="Russian", **extra)
            soundfile.write("raw.wav", wavs[0], rate)
            finish("raw.wav", name)
        attempt(name, make)


{"edge": edge, "light": light, "qwen-ready": lambda: qwen("CustomVoice"), "qwen-design": lambda: qwen("VoiceDesign")}[sys.argv[1]]()
if not list(OUT.glob("*.mp3")):
    sys.exit("Ни один образец не записан")
