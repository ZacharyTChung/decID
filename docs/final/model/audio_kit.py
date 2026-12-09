"""Shared audio tools for the promo video and the podcast: neural TTS, an original music bed,
ducking and loudness normalisation. Nothing here imitates a real person's voice.

Voices: Kokoro-82M (https://huggingface.co/hexgrad/Kokoro-82M, Apache 2.0), stock voices only.
Music: generated here from scratch (chords, bass, plucks and drums synthesised with numpy), so it is
original and free of third-party copyright.

Setup (once):  uv venv -p 3.11 .promo-work/tts-venv && VIRTUAL_ENV=.promo-work/tts-venv uv pip install
               "kokoro>=0.9.4" soundfile pyloudnorm scipy numpy en_core_web_sm@<spaCy wheel URL>
"""
from __future__ import annotations

import numpy as np
import pyloudnorm as pyln
from scipy.signal import butter, resample_poly, sosfilt

SR = 48000
_pipe = None


# Kokoro's inline pronunciation overrides, [word](/phonemes/), checked by printing its G2P output
# (docs/final/model/pronunciation_check.py). Without them it says "deck I D" and "Los Angels".
PRONOUNCE = [
    ("decID's", "[decID's](/dˈɛs ˌI dˈiz/)"),
    ("decID", "[decID](/dˈɛs ˌI dˈi/)"),
    ("Los Angeles", "[Los Angeles](/lɔs ˈænʤələs/)"),
    ("BUAD 301", "[BUAD 301](/bˌiˌjuˌAdˈi θɹˈi ˌO wˈʌn/)"),  # course number: "three oh one", not "three hundred one"
]


def say_name(text: str) -> str:
    """decID is said "dess I D"; Los Angeles as in English, not "Los Angels"; BUAD 301 as "three oh one"."""
    out, i = [], 0
    while i < len(text):
        for word, spoken in PRONOUNCE:
            if text.startswith(word, i):
                out.append(spoken)
                i += len(word)
                break
        else:
            out.append(text[i])
            i += 1
    return "".join(out)


def tts(text: str, voice: str = "af_heart", speed: float = 1.0) -> np.ndarray:
    """Mono float32 at 48 kHz."""
    global _pipe
    if _pipe is None:
        from kokoro import KPipeline
        _pipe = KPipeline(lang_code="a", repo_id="hexgrad/Kokoro-82M")
    parts = [r.audio.numpy() for r in _pipe(say_name(text), voice=voice, speed=speed)]
    a = np.concatenate(parts).astype(np.float32)
    return resample_poly(a, 2, 1).astype(np.float32)  # 24 kHz -> 48 kHz


# ---------------------------------------------------------------- music

NOTE = {"C": 0, "C#": 1, "D": 2, "D#": 3, "E": 4, "F": 5, "F#": 6, "G": 7, "G#": 8, "A": 9, "A#": 10, "B": 11}


def hz(name: str, octave: int) -> float:
    return 440.0 * 2 ** ((NOTE[name] + 12 * (octave + 1) - 69) / 12)


def _lp(x, cutoff):
    return sosfilt(butter(2, cutoff, "low", fs=SR, output="sos"), x)


def _hp(x, cutoff):
    return sosfilt(butter(2, cutoff, "high", fs=SR, output="sos"), x)


def music(duration: float, bpm: float = 100, lift_at: float | None = None, intro_bars: int = 2, seed: int = 7,
          progression=(("A", "C", "E"), ("F", "A", "C"), ("C", "E", "G"), ("G", "B", "D")), level: float = 0.5) -> np.ndarray:
    """A calm, modern bed: soft pad chords (Am-F-C-G), a sine bass, a plucked arpeggio, a light kick,
    and hi-hats plus a brighter pad after `lift_at` seconds. Stereo float32, `duration` seconds."""
    rng = np.random.default_rng(seed)
    n = int(duration * SR)
    t = np.arange(n) / SR
    beat = 60 / bpm
    bar = 4 * beat
    L = np.zeros(n, np.float32)
    R = np.zeros(n, np.float32)
    lift = np.zeros(n, np.float32) if lift_at is None else (t >= lift_at).astype(np.float32)
    lift = _lp(lift, 2.0)  # ease in over about half a second

    def add(sig, start, pan=0.0, gain=1.0):
        i = int(start * SR)
        if i >= n:
            return
        s = sig[: n - i] * gain
        L[i : i + len(s)] += s * (1 - pan) / 2 * 2 ** 0.5
        R[i : i + len(s)] += s * (1 + pan) / 2 * 2 ** 0.5

    nbars = int(np.ceil(duration / bar))
    for b in range(nbars):
        chord = progression[b % len(progression)]
        t0 = b * bar
        # pad: three detuned triangle-ish voices per note, slow attack and release
        m = int(bar * SR * 1.15)
        tt = np.arange(m) / SR
        env = np.minimum(1, tt / 0.6) * np.minimum(1, np.maximum(0, (bar * 1.15 - tt) / 0.5))
        pad = np.zeros(m)
        for k, name in enumerate(chord):
            f = hz(name, 4 if k else 3 if name in "AB" else 4)
            for det in (-0.12, 0.0, 0.11):
                ph = 2 * np.pi * f * (1 + det / 100) * tt + rng.uniform(0, 6.28)
                pad += (np.sin(ph) + 0.18 * np.sin(2 * ph) + 0.06 * np.sin(3 * ph)) / 3
        add((_lp(pad, 1800) * env * 0.075).astype(np.float32), t0, pan=-0.25)
        add((_lp(pad, 1800) * env * 0.075).astype(np.float32), t0 + 0.012, pan=0.25)
        # bass: root on beats 1 and 3, from bar 2
        if b >= intro_bars - 1:
            root = hz(chord[0], 2)
            for q in (0, 2):
                m2 = int(beat * 1.8 * SR)
                tb = np.arange(m2) / SR
                e = np.exp(-tb * 2.2) * np.minimum(1, tb / 0.01)
                add((np.sin(2 * np.pi * root * tb) * e * 0.20).astype(np.float32), t0 + q * beat)
        # plucked arpeggio in eighth notes, after the intro
        if b >= intro_bars:
            seq = [chord[0], chord[1], chord[2], chord[1]] * 2
            for e8, name in enumerate(seq):
                f = hz(name, 5 if e8 % 4 == 2 else 4)
                m3 = int(beat * 0.9 * SR)
                tp = np.arange(m3) / SR
                env3 = np.exp(-tp * 9) * np.minimum(1, tp / 0.004)
                pl = (np.sin(2 * np.pi * f * tp) + 0.3 * np.sin(4 * np.pi * f * tp)) * env3
                add((pl * 0.05).astype(np.float32), t0 + e8 * beat / 2, pan=0.35 if e8 % 2 else -0.35)
        # kick on 1 and 3, and on every beat after the lift
        if b >= intro_bars:
            for q in range(4):
                when = t0 + q * beat
                if q in (1, 3) and (lift_at is None or when < lift_at):
                    continue
                m4 = int(0.35 * SR)
                tk = np.arange(m4) / SR
                f = 50 + 70 * np.exp(-tk * 30)
                kk = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tk * 9)
                add((kk * 0.22).astype(np.float32), when)
        # hats on the off-beats after the lift
        if lift_at is not None:
            for q in range(8):
                when = t0 + q * beat / 2
                if when < lift_at or q % 2 == 0:
                    continue
                m5 = int(0.06 * SR)
                hh = _hp(rng.standard_normal(m5), 7000) * np.exp(-np.arange(m5) / SR * 60)
                add((hh * 0.05).astype(np.float32), when, pan=0.2)
    # brighter shimmer after the lift: the pad an octave up, high-passed
    if lift_at is not None:
        shimmer = _hp(np.roll(L + R, 0), 2500) * 0.35
        L += (shimmer * lift).astype(np.float32)
        R += (shimmer * lift).astype(np.float32)
    out = np.stack([L, R], axis=1)
    fade_in = np.minimum(1, t / 1.0)[:, None]
    fade_out = np.minimum(1, np.maximum(0, (duration - t) / 2.5))[:, None]
    out = out * fade_in * fade_out
    return (out / (np.abs(out).max() + 1e-9) * level).astype(np.float32)


# ---------------------------------------------------------------- mixing

def place(track: np.ndarray, clip: np.ndarray, start: float) -> None:
    i = int(start * SR)
    j = min(len(track), i + len(clip))
    if j > i:
        track[i:j] += clip[: j - i]


def duck(music_st: np.ndarray, voice: np.ndarray, depth_db: float = 14.0, attack: float = 0.08, release: float = 0.5) -> np.ndarray:
    """Lower the music by `depth_db` wherever the voice is speaking (sidechain-style envelope)."""
    a = np.abs(voice)
    win = int(0.03 * SR)
    rms = np.sqrt(np.convolve(a * a, np.ones(win) / win, mode="same"))
    hop = 48  # the envelope runs at 1 kHz, then is interpolated back to 48 kHz
    speaking = (rms[::hop] > 0.01).astype(np.float32)
    rate = SR / hop
    ca, cr = np.exp(-1 / (attack * rate)), np.exp(-1 / (release * rate))
    # The envelope looks ahead by the attack time so the music is already down when a word starts.
    look = int(attack * rate)
    sp = np.concatenate([speaking[look:], np.zeros(look, np.float32)])
    env_k = np.zeros_like(sp)
    v = 0.0
    for k in range(len(sp)):
        target = sp[k]
        c = ca if target > v else cr
        v = target + (v - target) * c
        env_k[k] = v
    env = np.interp(np.arange(len(voice)) / hop, np.arange(len(env_k)), env_k)
    gain = 10 ** (-depth_db * env / 20)
    return music_st * gain[:, None]


def master(mix: np.ndarray, lufs: float = -16.0, ceiling_db: float = -1.0) -> np.ndarray:
    """Normalise integrated loudness to `lufs`, then keep peaks under `ceiling_db` with a soft limiter."""
    meter = pyln.Meter(SR)
    loud = meter.integrated_loudness(mix)
    out = pyln.normalize.loudness(mix, loud, lufs)
    ceil = 10 ** (ceiling_db / 20)
    over = np.abs(out) > ceil * 0.8
    if over.any():
        knee = ceil * 0.8
        s = np.sign(out)
        mag = np.abs(out)
        out = np.where(over, s * (knee + (ceil - knee) * np.tanh((mag - knee) / (ceil - knee))), out)
    return out.astype(np.float32)


def loudness(mix: np.ndarray) -> float:
    return float(pyln.Meter(SR).integrated_loudness(mix))
