"""Gera a narração de um vídeo pelo Dark Planner e sincroniza as cenas com a fala.

Uso:  python scripts/narrar.py videos/nariz-superpoder.json [--forcar]

- Junta as frases de `narracao` (1 por cena) com pausas curtas e gera 1 áudio (gasta 1 da cota).
- Se o mp3 já existir, NÃO gera de novo (use --forcar para gastar outro áudio).
- Lê o SRT por palavra, acha onde cada frase começa e grava no JSON:
    "audio": "audio/<nome>.mp3", "duracoes": [frames de cada cena]
"""
import json
import re
import subprocess
import sys
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
DARKPLANNER = "C:/Users/Wallison/.claude/darkplanner/darkplanner.py"
VOZ = "74c1ba46-d1c8-4361-a960-f0b3341f30d7"  # Alexa - pt-BR, social media
FPS = 30
PAUSA = ' <break time="0.35s"/> '
ANTECIPA = 0.12  # a cena entra um pouquinho antes da fala
FIM_EXTRA = 1.6  # segundos depois da última palavra
MINIMO = 45  # frames mínimos por cena


def cenas_esperadas(r):
    """(quantidade de frases/cenas, descrição da ordem) para o modelo do vídeo"""
    return 2 + len(r["fatos"]), f"gancho, {len(r['fatos'])} fatos, final"


def ler_trechos(caminho: Path):
    """Lê um SRT e devolve [(início_s, fim_s, texto)]."""
    def seg(t):
        h, m, s = t.replace(",", ".").split(":")
        return int(h) * 3600 + int(m) * 60 + float(s)

    blocos = re.split(r"\n\s*\n", caminho.read_text(encoding="utf-8-sig").strip())
    trechos = []
    for b in blocos:
        linhas = [l for l in b.splitlines() if l.strip()]
        tempo = next((l for l in linhas if "-->" in l), None)
        if not tempo:
            continue
        ini, fim = [seg(x.strip()) for x in tempo.split("-->")]
        texto = " ".join(linhas[linhas.index(tempo) + 1:]).strip()
        trechos.append((ini, fim, texto))
    return trechos


def main():
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    forcar = "--forcar" in sys.argv
    arq = Path(args[0]).resolve()
    r = json.loads(arq.read_text(encoding="utf-8"))
    frases = r["narracao"]
    esperado, ordem = cenas_esperadas(r)
    if len(frases) != esperado:
        sys.exit(f"narracao precisa ter {esperado} frases ({ordem}); tem {len(frases)}")

    nome = arq.stem
    mp3 = RAIZ / "public" / "audio" / f"{nome}.mp3"
    srt = mp3.with_suffix(".palavra.srt")
    mp3.parent.mkdir(parents=True, exist_ok=True)

    if mp3.exists() and srt.exists() and not forcar:
        print(f"Áudio já existe, reaproveitando: {mp3.name}")
    else:
        txt = mp3.with_suffix(".txt")
        txt.write_text(PAUSA.join(frases), encoding="utf-8")
        subprocess.run([sys.executable, DARKPLANNER, "gerar", str(txt), str(mp3), VOZ, "--srt"], check=True)

    # O SRT principal vem por trecho de frase. Cada palavra vira (início do trecho, fim, palavra, posição).
    # Para achar quando uma frase começa: pega o trecho que contém a 1ª palavra dela e
    # interpola dentro do trecho pela posição da palavra (exato quando a frase abre o trecho).
    trechos = ler_trechos(mp3.with_suffix(".srt"))
    if not trechos:
        sys.exit("SRT veio vazio")
    palavras_srt = []  # (indice_trecho, posicao_no_trecho, total_no_trecho)
    for ti, (_, _, texto) in enumerate(trechos):
        ws = texto.split()
        for pi in range(len(ws)):
            palavras_srt.append((ti, pi, len(ws)))

    inicios = [0.0]
    acumulado = 0
    for k in range(1, len(frases)):
        acumulado += len(frases[k - 1].split())
        if acumulado >= len(palavras_srt):
            sys.exit("a contagem de palavras do SRT não bate com a narração")
        ti, pi, n = palavras_srt[acumulado]
        ini, fim_t, _ = trechos[ti]
        t = ini + (fim_t - ini) * pi / n
        inicios.append(max(0.0, t - ANTECIPA))
    fim = trechos[-1][1] + FIM_EXTRA

    marcos = [round(t * FPS) for t in inicios] + [round(fim * FPS)]
    duracoes = [max(MINIMO, marcos[k + 1] - marcos[k]) for k in range(len(frases))]

    dur_audio = float(subprocess.run(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(mp3)],
        capture_output=True, text=True, check=True).stdout.strip())

    r["audio"] = f"audio/{nome}.mp3"
    r["duracoes"] = duracoes
    arq.write_text(json.dumps(r, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"Áudio: {dur_audio:.1f}s | vídeo: {sum(duracoes) / FPS:.1f}s")
    print("Início de cada cena (s):", [round(t, 2) for t in inicios])
    print("Duração por cena (frames):", duracoes)


if __name__ == "__main__":
    main()
