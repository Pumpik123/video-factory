"""Голос Qwen3-TTS (Apache 2.0) по образцу из voices/ с проверкой: распознаём речь и сравниваем с текстом.

Образец синтетический, создан моделью Qwen VoiceDesign, реального человека за ним нет.
"""
import difflib
import hashlib
import json
import re
from functools import lru_cache
from pathlib import Path

VOICES = Path(__file__).resolve().parent.parent / "voices"
MODEL = "Qwen/Qwen3-TTS-12Hz-1.7B-Base"
GOOD, BAD, TRIES = 0.93, 0.75, 4


@lru_cache
def speaker(name):
    import torch
    from qwen_tts import Qwen3TTSModel
    model = Qwen3TTSModel.from_pretrained(MODEL, device_map="cpu", dtype=torch.float32)
    prompt = model.create_voice_clone_prompt(
        ref_audio=str(VOICES / f"{name}.wav"), ref_text=(VOICES / f"{name}.txt").read_text(encoding="utf-8").strip())
    return model, prompt


@lru_cache
def listener():
    from faster_whisper import WhisperModel
    return WhisperModel("small", device="cpu", compute_type="int8")


# Распознаватель пишет числа цифрами, а в тексте они словами, поэтому числа в сравнении не участвуют.
NUMBER = re.compile(
    r"\d+|\b(?:ноль|нуля|один|одна|одно|одного|одной|два|две|двух|двумя|три|трех|тремя|четыр\w*|пят\w*|шест\w*|"
    r"семь|семи|седьм\w*|семьсот|семисот|восем\w*|восьм\w*|девят\w*|девяност\w*|десят\w*|\w+надцат\w*|двадцат\w*|"
    r"тридцат\w*|сорок\w*|сто|ста|сотн\w*|двести|двухсот|триста|трехсот|тысяч\w*|миллион\w*|миллиард\w*)\b")


def letters(text):
    return re.sub(r"[^а-яa-z]", "", NUMBER.sub("", text.lower().replace("ё", "е")))


def recognize(path):
    import librosa
    audio, _ = librosa.load(path, sr=16000)  # сами читаем wav: чтение файлов в faster-whisper ломается на новом PyAV
    segments, _ = listener().transcribe(audio, language="ru", word_timestamps=True, beam_size=5)
    words = [w for s in segments for w in s.words]
    return "".join(w.word for w in words).strip(), [(w.start, w.end) for w in words]


def say(text, name, dst, cache):
    """Пишет wav в dst, возвращает границы слов. Лучший из нескольких дублей хранится в cache."""
    import shutil
    import soundfile
    import torch
    cache.mkdir(parents=True, exist_ok=True)
    sample = (VOICES / f"{name}.wav").read_bytes()
    key = hashlib.sha256(f"{MODEL}|{name}|{text}".encode() + sample).hexdigest()[:20]
    wav, info = cache / f"{key}.wav", cache / f"{key}.json"
    if not info.exists():
        model, prompt = speaker(name)
        best = -1
        for seed in range(1, TRIES + 1):
            torch.manual_seed(seed)
            audio, rate = model.generate_voice_clone(text=text, language="Russian", voice_clone_prompt=prompt,
                                                     max_new_tokens=400)
            take = cache / "take.wav"
            soundfile.write(take, audio[0], rate)
            heard, marks = recognize(take)
            score = difflib.SequenceMatcher(None, letters(text), letters(heard), autojunk=False).ratio()
            pace = len(text) / (len(audio[0]) / rate)
            print(f"  дубль {seed}: совпадение {score:.2f}, {pace:.0f} зн/с, слышно: {heard}", flush=True)
            if not 7 <= pace <= 24:
                score -= 0.2
            if score > best:
                best = score
                shutil.move(take, wav)
                result = {"text": text, "score": round(score, 3), "marks": marks}
            if score >= GOOD:
                break
        if best < BAD:
            raise RuntimeError(f"голос неразборчиво произнёс фразу: {text}")
        info.write_text(json.dumps(result, ensure_ascii=False), encoding="utf-8")
    shutil.copy(wav, dst)
    return json.loads(info.read_text(encoding="utf-8"))["marks"]
