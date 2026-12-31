"""Записывает голоса героев из cast.json и дубли реплик ролика.

python scripts/cast_voices.py cast [ГЕРОЙ]    образцы всех героев или одного; новые голоса попадают в voices/<герой>.wav и .txt
python scripts/cast_voices.py lines N ФАЙЛ    дубль номер N для каждой реплики ролика
"""
import json
import shutil
import sys
from pathlib import Path

import soundfile
import torch

import qwen_voice as qv

ROOT = Path(__file__).resolve().parent.parent
ALL = CAST = json.loads((ROOT / "cast.json").read_text(encoding="utf-8"))
OUT = ROOT / "samples"
OUT.mkdir(exist_ok=True)


def design(only=()):
    """Придумывает голос по описанию. Из трёх вариантов остаётся самый разборчивый. only: какие герои нужны."""
    model = None
    CAST = {k: v for k, v in ALL.items() if not only or k in only}
    for name, hero in CAST.items():
        text, wav = hero["sample"], ROOT / "voices" / f"{name}.wav"
        if "design" in hero["voice"] and not wav.exists():
            model = model or qv.load("VoiceDesign")
            best = -1
            for seed in (1, 2, 3):
                torch.manual_seed(seed)
                audio, rate = model.generate_voice_design(text=text, language="English", instruct=hero["voice"]["design"], max_new_tokens=400)
                soundfile.write(OUT / "take.wav", audio[0], rate)
                score = qv.rate(OUT / "take.wav", text, "English")[0]
                print(name, seed, round(score, 2), flush=True)
                if score > best:
                    best = score
                    shutil.move(OUT / "take.wav", wav)
                if score > 0.95:
                    break
            wav.with_suffix(".txt").write_text(text + "\n", encoding="utf-8")
        if wav.exists():
            shutil.copy(wav, OUT / f"cast-{name}.wav")
            shutil.copy(wav.with_suffix(".txt"), OUT / f"cast-{name}.txt")
    for name, hero in CAST.items():
        if "speaker" in hero["voice"]:
            audio, rate = qv.perform(hero["sample"], hero["voice"], hero.get("sampleStyle", ""), "English", name, 1)
            soundfile.write(OUT / f"cast-{name}.wav", audio, rate)


def lines(seed, video):
    # Голос тостера и других придуманных героев берётся из voices/, поэтому сначала запускается cast
    for scene in json.loads(Path(video).read_text(encoding="utf-8"))["scenes"]:
        for line in scene["lines"]:
            hero = CAST[line["who"]]["voice"]
            if "design" in hero and not (ROOT / "voices" / f"{line['who']}.wav").exists():
                continue
            text = line.get("say", line["text"])
            if (qv.TAKES / f"{qv.take_key(text, hero, line.get('style', ''), 'English', line['who'])}.json").exists():
                continue  # дубль уже отобран
            audio, rate = qv.perform(text, hero, line.get("style", ""), "English", line["who"], seed)
            base = OUT / f"{qv.take_key(text, hero, line.get('style', ''), 'English', line['who'])}-{seed}"
            soundfile.write(f"{base}.wav", audio, rate)
            score, heard, marks = qv.rate(f"{base}.wav", text, "English")
            Path(f"{base}.json").write_text(json.dumps({"text": text, "score": round(score, 3), "heard": heard, "marks": marks}), encoding="utf-8")
            print(seed, round(score, 2), heard, flush=True)


if sys.argv[1] == "cast":
    design(sys.argv[2:])
else:
    lines(int(sys.argv[2]), sys.argv[3])
