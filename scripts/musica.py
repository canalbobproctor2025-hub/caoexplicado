"""Compõe uma trilha original (sem direitos de terceiros) para os Reels.

Uso:  python scripts/musica.py [semente] [bpm]
Gera public/musica/trilha-<semente>.mp3 (~70s), animada, estilo "cozinha feliz":
marimba em arpejo, baixo, bumbo, palmas e chimbal. Sementes diferentes = melodias diferentes.
"""
import subprocess
import sys
import wave
from pathlib import Path

import numpy as np

RAIZ = Path(__file__).resolve().parent.parent
SR = 44100

semente = int(sys.argv[1]) if len(sys.argv) > 1 else 1
BPM = float(sys.argv[2]) if len(sys.argv) > 2 else 118.0
rng = np.random.default_rng(semente)
BATIDA = 60.0 / BPM
COMPASSOS = int(70 / (4 * BATIDA)) + 1
total = int(COMPASSOS * 4 * BATIDA * SR)
mix = np.zeros(total)


def nota(midi):
    return 440.0 * 2 ** ((midi - 69) / 12)


def env(n, ataque=0.005, decai=8.0):
    t = np.arange(n) / SR
    a = np.minimum(1, t / ataque)
    return a * np.exp(-decai * t)


def poe(sinal, inicio_s, ganho=1.0):
    i = int(inicio_s * SR)
    j = min(total, i + len(sinal))
    if i < total:
        mix[i:j] += sinal[: j - i] * ganho


def marimba(midi, dur=0.45):
    n = int(dur * SR)
    t = np.arange(n) / SR
    f = nota(midi)
    s = np.sin(2 * np.pi * f * t) + 0.35 * np.sin(2 * np.pi * f * 4 * t) * np.exp(-30 * t)
    return s * env(n, 0.002, 7.0)


def baixo(midi, dur):
    n = int(dur * SR)
    t = np.arange(n) / SR
    f = nota(midi)
    s = np.sin(2 * np.pi * f * t) + 0.3 * np.sin(2 * np.pi * 2 * f * t)
    return np.tanh(1.5 * s) * env(n, 0.01, 3.0)


def bumbo():
    n = int(0.35 * SR)
    t = np.arange(n) / SR
    freq = 50 + 90 * np.exp(-35 * t)
    return np.sin(2 * np.pi * np.cumsum(freq) / SR) * np.exp(-9 * t)


def ruido(dur, decai, passa_alta=True):
    n = int(dur * SR)
    r = rng.standard_normal(n)
    if passa_alta:
        r = np.diff(r, prepend=0)
    return r * env(n, 0.001, decai)


def palma():
    s = np.zeros(int(0.25 * SR))
    for k in range(3):  # 3 batidas rápidas = palma
        p = ruido(0.2, 25)
        o = int(k * 0.011 * SR)
        s[o:o + len(p)] += p[: len(s) - o]
    return s


# Progressão alegre em Dó maior: C - G - Am - F  (ou variação pela semente)
progressoes = [
    [(60, [0, 4, 7]), (55, [0, 4, 7]), (57, [0, 3, 7]), (53, [0, 4, 7])],
    [(53, [0, 4, 7]), (55, [0, 4, 7]), (60, [0, 4, 7]), (57, [0, 3, 7])],
    [(60, [0, 4, 7]), (57, [0, 3, 7]), (53, [0, 4, 7]), (55, [0, 4, 7])],
]
prog = progressoes[semente % len(progressoes)]
padrao = rng.permutation([0, 1, 2, 1, 2, 0, 2, 1])  # ordem do arpejo (8 colcheias)
oitava = [12, 12, 12, 24, 12, 24, 12, 12]

for c in range(COMPASSOS):
    t0 = c * 4 * BATIDA
    raiz, intervalos = prog[c % len(prog)]
    intro = c < 2
    # bateria
    for b in range(4):
        tb = t0 + b * BATIDA
        if not intro:
            poe(bumbo(), tb, 0.9)
        if b in (1, 3) and not intro:
            poe(palma(), tb, 0.35)
        for meio in (0, 0.5):
            poe(ruido(0.06, 60), tb + meio * BATIDA, 0.12 if meio else 0.07)
    # baixo: tônica no 1 e no 3, quinta saltitante
    for b, inter, d in ((0, 0, 0.9), (1.5, 7, 0.4), (2, 0, 0.9), (3.5, 12, 0.4)):
        if not intro:
            poe(baixo(raiz - 24 + inter, d * BATIDA), t0 + b * BATIDA, 0.55)
    # marimba em colcheias
    for k in range(8):
        idx = padrao[k]
        m = raiz + intervalos[idx] + oitava[k]
        poe(marimba(m), t0 + k * BATIDA / 2, 0.32)
    # pequena melodia a cada 2 compassos
    if c % 2 == 1 and not intro:
        topo = raiz + 24 + intervalos[2]
        for k, d in enumerate([0, 2, 4, 7]):
            poe(marimba(topo + [0, 2, 4, 2][k], 0.3), t0 + (2 + k * 0.5) * BATIDA, 0.22)

# master: normaliza, compressão suave, fade in/out
mix = np.tanh(1.2 * mix / np.max(np.abs(mix)))
fade = int(2.5 * SR)
mix[:int(0.05 * SR)] *= np.linspace(0, 1, int(0.05 * SR))
mix[-fade:] *= np.linspace(1, 0, fade)
mix = (mix / np.max(np.abs(mix)) * 0.89 * 32767).astype(np.int16)

saida = RAIZ / "public" / "musica" / f"trilha-{semente:02d}.mp3"
saida.parent.mkdir(parents=True, exist_ok=True)
wav = saida.with_suffix(".wav")
with wave.open(str(wav), "wb") as w:
    w.setnchannels(1)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes(mix.tobytes())
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(wav), "-ac", "2", "-b:a", "192k", str(saida)], check=True)
wav.unlink()
print(f"Trilha: {saida.name} | {BPM:.0f} BPM | {total / SR:.1f}s")
