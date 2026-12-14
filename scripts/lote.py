"""Produz um lote de Reels com 1 único áudio do Dark Planner.

Uso (LOTE = lote02; roteiros em videos/LOTE.txt):
  python scripts/lote.py roteiros LOTE   # gera os JSON em videos/LOTE/
  python scripts/lote.py narrar LOTE     # 1 áudio com todos (gasta 1 da cota; não repete se já existir)
  python scripts/lote.py cortar LOTE     # corta 1 mp3 por vídeo e preenche audio/duracoes
  python scripts/lote.py render LOTE     # renderiza vídeo + capa e monta postagem/fila/LOTE (retomável)

O corte usa o SRT para saber onde cada frase deve começar e encaixa no silêncio mais próximo.
"""
import json
import re
import shutil
import subprocess
import sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

from narrar import ANTECIPA, DARKPLANNER, FIM_EXTRA, FPS, MINIMO, RAIZ, VOZ, ler_trechos

ORDINAIS = ["Primeiro", "Segundo", "E terceiro"]
FINAIS = [
    "Comenta aí e segue o Cão Explicado!",
    "Conta pra gente e segue o Cão Explicado!",
    "Responde nos comentários e segue o Cão Explicado!",
    "Deixa seu comentário e segue o Cão Explicado pra entender seu cão!",
]
PAUSA_CENA = ' <break time="1.2s"/> '
PAUSA_VIDEO = ' <break time="3s"/> '
TAGS = "#cachorro #cachorros #cães #dog #doglover #curiosidades #vocesabia #petlovers #caoexplicado #mundopet"


def receitas(lote):
    return sorted((RAIZ / "videos" / lote).glob("*.json"))


def ler(arq):
    return json.loads(arq.read_text(encoding="utf-8"))


def gravar(arq, r):
    arq.write_text(json.dumps(r, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


def roteiros(lote):
    linhas = [l.strip() for l in (RAIZ / "videos" / f"{lote}.txt").read_text(encoding="utf-8").splitlines()]
    blocos = []
    for l in linhas:
        if l.startswith("= "):
            blocos.append([l[2:]])
        elif l and not l.startswith("#"):
            blocos[-1].append(l)
    pasta = RAIZ / "videos" / lote
    pasta.mkdir(exist_ok=True)
    for n, b in enumerate(blocos, 1):
        if len(b) != 4:
            sys.exit(f"bloco {n} ({b[0]}) precisa de 3 fatos")
        slug, emoji, gancho, pergunta = [x.strip() for x in b[0].split("|")]
        fatos = [dict(zip(("emoji", "titulo", "texto"), (x.strip() for x in f.split("|")))) for f in b[1:]]
        narracao = [gancho] + [f"{o}: {f['texto'][0].lower() + f['texto'][1:]}" if not f["texto"].startswith(
            ("Chaser", "Laika", "Hachiko")) else f"{o}: {f['texto']}" for o, f in zip(ORDINAIS, fatos)]
        narracao.append(f"{pergunta} {FINAIS[(n - 1) % len(FINAIS)]}")
        legenda = (f"{gancho} {emoji}🐶\n\n" + "\n".join(f"{f['emoji']} {f['texto']}" for f in fatos)
                   + f"\n\n{pergunta} 👇\n\nSegue o @caoexplicado pra entender seu cão todo dia 🐾\n\n{TAGS}")
        gravar(pasta / f"{n:02d}-{slug}.json", {
            "modelo": "vocesabia", "gancho": gancho, "emoji": emoji, "fatos": fatos, "pergunta": pergunta,
            "narracao": narracao, "musica": f"musica/trilha-0{(n - 1) % 4 + 1}.mp3", "legenda": legenda})
    print(len(blocos), "roteiros")


def narrar(lote):
    mp3 = RAIZ / "public" / "audio" / f"{lote}.mp3"
    if mp3.exists():
        print("Áudio já existe:", mp3)
        return
    texto = PAUSA_VIDEO.join(PAUSA_CENA.join(ler(a)["narracao"]) for a in receitas(lote))
    mp3.parent.mkdir(parents=True, exist_ok=True)
    mp3.with_suffix(".txt").write_text(texto, encoding="utf-8")
    subprocess.run([sys.executable, DARKPLANNER, "gerar", str(mp3.with_suffix(".txt")), str(mp3), VOZ, "--srt"],
                   check=True)


def silencios(mp3):
    r = subprocess.run(["ffmpeg", "-i", str(mp3), "-af", "silencedetect=n=-35dB:d=0.2", "-f", "null", "-"],
                       capture_output=True, text=True, encoding="utf-8", errors="replace")
    ini = [float(x) for x in re.findall(r"silence_start: ([\d.]+)", r.stderr)]
    fim = [float(x) for x in re.findall(r"silence_end: ([\d.]+)", r.stderr)]
    return list(zip(ini, fim))


def normal(t):
    return re.sub(r"\W", "", t.lower())


def cortar(lote):
    mp3 = RAIZ / "public" / "audio" / f"{lote}.mp3"
    arqs = receitas(lote)
    dados = [ler(a) for a in arqs]
    trechos = ler_trechos(mp3.with_suffix(".srt"))
    sil = silencios(mp3)

    # linha do tempo por letra: cada letra do SRT ganha um instante (interpolado dentro do trecho)
    letras, tempos = [], []
    for ini, fim, texto in trechos:
        t = normal(texto)
        letras.append(t)
        tempos += [ini + (fim - ini) * i / len(t) for i in range(len(t))]
    srt = "".join(letras)

    pos, marcos = 0, []  # marcos[i] = (silêncio antes da frase i)
    for v, d in enumerate(dados):
        for c, frase in enumerate(d["narracao"]):
            alvo = normal(frase)
            achou = srt.find(alvo[:12], max(0, pos - 30), pos + 200)
            if achou < 0:
                sys.exit(f"não achei no SRT: vídeo {arqs[v].stem} frase {c}: {frase}")
            pos = achou + len(alvo)
            if v == 0 and c == 0:
                marcos.append((0.0, sil[0][1] if sil and sil[0][0] < 0.05 else 0.0))
                continue
            t = tempos[achou]
            minimo = 2.0 if c == 0 else 0.7
            cand = [s for s in sil if s[1] - s[0] >= minimo and abs(s[1] - t) < 2.0]
            if not cand:
                sys.exit(f"sem pausa perto de {t:.1f}s: vídeo {arqs[v].stem} frase {c}")
            melhor = min(cand, key=lambda s: abs(s[1] - t))
            if melhor[1] <= marcos[-1][1]:
                sys.exit(f"pausa repetida em {t:.1f}s: {arqs[v].stem} frase {c}")
            marcos.append(melhor)

    total = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0",
                                  str(mp3)], capture_output=True, text=True, check=True).stdout)
    saida = RAIZ / "public" / "audio" / lote
    saida.mkdir(exist_ok=True)
    k, relatorio = 0, []
    for arq, d in zip(arqs, dados):
        n = len(d["narracao"])
        corte_ini = max(0.0, marcos[k][1] - 0.08)
        corte_fim = marcos[k + n][0] + 0.25 if k + n < len(marcos) else total
        dur = corte_fim - corte_ini
        ritmo = len(normal("".join(d["narracao"]))) / dur
        if not (15 < dur < 55):
            sys.exit(f"duração estranha em {arq.stem}: {dur:.1f}s")
        relatorio.append((ritmo, arq.stem, dur))
        inicios = [0.0] + [max(0.0, marcos[k + i][1] - corte_ini - ANTECIPA) for i in range(1, n)]
        quadros = [round(t * FPS) for t in inicios] + [round((dur + FIM_EXTRA - 0.25) * FPS)]
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", f"{corte_ini:.3f}", "-t", f"{dur:.3f}", "-i", str(mp3),
                        "-b:a", "128k", str(saida / f"{arq.stem}.mp3")], check=True)
        d["audio"] = f"audio/{lote}/{arq.stem}.mp3"
        d["duracoes"] = [max(MINIMO, quadros[i + 1] - quadros[i]) for i in range(n)]
        gravar(arq, d)
        k += n
    durs = [x[2] for x in relatorio]
    print(f"{len(relatorio)} cortes | áudio {total / 60:.1f} min | vídeos de {min(durs):.1f}s a {max(durs):.1f}s")
    relatorio.sort()
    for ritmo, nome, dur in relatorio[:3] + relatorio[-3:]:
        print(f"  ritmo {ritmo:.1f} letras/s  {nome}  {dur:.1f}s")


def rodar(cmd, tentativas=3):
    """Repete em caso de falha passageira do Remotion (fontes, navegador)."""
    for n in range(tentativas):
        r = subprocess.run(cmd, cwd=RAIZ, capture_output=True, text=True, encoding="utf-8", errors="replace")
        if r.returncode == 0:
            return
        print(f"falhou (tentativa {n + 1}):", (r.stderr or r.stdout)[-1500:], flush=True)
    sys.exit("desisti: " + " ".join(map(str, cmd)))


def um(lote, arq):
    fila = RAIZ / "postagem" / "fila" / lote
    mp4, png = fila / f"{arq.stem}.mp4", fila / f"{arq.stem}.png"
    if not mp4.exists():
        tmp = RAIZ / "out" / lote / f"{arq.stem}.mp4"
        rodar([sys.executable, str(RAIZ / "scripts" / "render.py"), str(arq), str(tmp)])
        shutil.move(tmp, mp4)
    if not png.exists():
        npx = "npx.cmd" if sys.platform == "win32" else "npx"
        rodar([npx, "remotion", "still", "src/index.ts", "Capa", str(png), f"--props={arq}", "--log=error"])
    (fila / f"{arq.stem}.txt").write_text(ler(arq)["legenda"], encoding="utf-8")
    print("pronto", arq.stem, flush=True)


def render(lote):
    (RAIZ / "postagem" / "fila" / lote).mkdir(parents=True, exist_ok=True)
    with ThreadPoolExecutor(2) as p:
        list(p.map(lambda a: um(lote, a), receitas(lote)))
    print("TUDO PRONTO")


if __name__ == "__main__":
    {"roteiros": roteiros, "narrar": narrar, "cortar": cortar, "render": render}[sys.argv[1]](sys.argv[2])
