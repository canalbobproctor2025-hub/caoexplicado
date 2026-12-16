"""Lote de Reels no modelo "historia" (mascote vivendo a cena) com 1 único áudio do Dark Planner.

Uso (roteiros em videos/LOTE.txt; formato explicado no topo de videos/lote03.txt):
  python scripts/historias.py roteiros LOTE   # confere tudo e gera os JSON em videos/LOTE/
  python scripts/historias.py narrar LOTE     # 1 áudio com todos (gasta 1 da cota; não repete se já existir)
  python scripts/historias.py cortar LOTE     # 1 mp3 por vídeo + tempos das cenas e das palavras
  python scripts/historias.py render LOTE     # vídeo + capa + legenda em postagem/fila/LOTE (retomável)
"""
import re
import shutil
import subprocess
import sys
from concurrent.futures import ThreadPoolExecutor

from lote import gravar, ler, narrar as _narrar, normal, receitas, rodar, silencios
import lote as base
from narrar import ANTECIPA, FPS, RAIZ, ler_trechos

base.PAUSA_CENA = ' <break time="0.35s"/> '
FIM = 0.9  # segundos depois da última palavra
TAGS = "#cachorro #comportamentocanino #amocachorro #curiosidades #caoexplicado"  # o Instagram aceita no máximo 5

POSES = "sentado empe andando correndo girando deitado dormindo barriga cavando convite".split()
HUMORES = "normal feliz triste medo bravo sono dormindo amor curioso surpreso".split()
FX = "coracoes notas estrelas latido zzz poeira gotas cheiro".split()


def nomes(arquivo, inicio):
    """Chaves de um Record do código (raças, cenários), para validar o roteiro antes de gastar áudio."""
    txt = (RAIZ / "src" / arquivo).read_text(encoding="utf-8")
    return set(re.findall(r"^  (\w+):", txt[txt.index(inicio):], re.M))


def cena(desc, onde, racas, cenarios):
    partes = desc.split()
    c = dict(zip(("cenario", "pose", "humor"), partes))
    assert c["cenario"] in cenarios and c["pose"] in POSES and c["humor"] in HUMORES, f"{onde}: {partes[:3]}"
    for o in partes[3:]:
        if o == "perto":
            c["camera"] = "perto"
            continue
        k, v = o.split("=", 1)
        if k == "b":
            v, _, sinal = v.partition("+")
            c["balao"] = v
            if sinal:
                assert sinal in ("ok", "no"), f"{onde}: {o}"
                c["sinal"] = sinal
        elif k == "i":
            c["itens"] = v.split(",")
        elif k == "fx":
            assert v in FX, f"{onde}: {o}"
            c["fx"] = v
        elif k == "t":
            assert v in ("mao", "pernas", "andando"), f"{onde}: {o}"
            c["tutor"] = v
        elif k in ("r", "d"):
            assert v in racas, f"{onde}: {o}"
            c["raca" if k == "r" else "dois"] = v
        elif k == "p":
            c["placa"] = v.replace("_", " ")
        elif k == "n":
            c["numero"] = v
        else:
            sys.exit(f"{onde}: opção desconhecida {o}")
    return c


def roteiros(lote):
    racas, cenarios = nomes("Cao.tsx", "export const RACAS"), nomes("Cenario.tsx", "const CEN:")
    videos = []
    for l in (RAIZ / "videos" / f"{lote}.txt").read_text(encoding="utf-8").splitlines():
        l = l.strip()
        if l.startswith("= "):
            videos.append([l[2:]])
        elif l and not l.startswith("#"):
            videos[-1].append(l)
    pasta = RAIZ / "videos" / lote
    pasta.mkdir(exist_ok=True)
    tam, slugs = [], set()
    for n, (cab, *linhas) in enumerate(videos, 1):
        slug, emoji, titulo, pergunta = [x.strip() for x in cab.split("|")]
        assert slug not in slugs, slug
        slugs.add(slug)
        cenas, frases = [], []
        for k, l in enumerate(linhas):
            desc, frase = [x.strip() for x in l.split("|")]
            assert not re.search(r"\d", frase), f"{slug}: número por extenso: {frase}"
            cenas.append(cena(desc, f"{slug} cena {k}", racas, cenarios))
            frases.append(frase)
        assert len(titulo) <= 34, f"{slug}: título longo"
        assert len(cenas) >= 6, slug
        assert frases[-1].lower().rstrip("!").endswith("segue o cão explicado"), f"{slug}: sem chamada final"
        tam.append((sum(map(len, frases)), slug))
        legenda = (f"{titulo} {emoji}\n\n{frases[0]}\n\n" + "\n".join(f"🐾 {x}" for x in frases[1:-1])
                   + f"\n\n{pergunta} Comenta aqui 👇\n\n💾 Salva e manda pra quem ama cachorro\n"
                   f"💛 Segue o @caoexplicado: vídeo novo todo dia\n\n{TAGS}")
        assert len(legenda) < 2200, slug
        gravar(pasta / f"{n:02d}-{slug}.json", {
            "modelo": "historia", "titulo": titulo, "emoji": emoji, "cenas": cenas, "narracao": frases,
            "musica": f"musica/trilha-0{(n - 1) % 4 + 1}.mp3", "legenda": legenda})
    tam.sort()
    print(len(videos), "roteiros | letras por vídeo:", tam[0], "a", tam[-1], "| total", sum(t for t, _ in tam))


def linha_do_tempo(trechos):
    """Texto corrido do SRT (só letras) e o instante de cada letra."""
    letras, tempos = "", []
    for ini, fim, texto in trechos:
        t = normal(texto)
        letras += t
        tempos += [ini + (fim - ini) * i / len(t) for i in range(len(t))]
    return letras, tempos


def cortar(lote):
    mp3 = RAIZ / "public" / "audio" / f"{lote}.mp3"
    arqs = receitas(lote)
    dados = [ler(a) for a in arqs]
    srt, tempos = linha_do_tempo(ler_trechos(mp3.with_suffix(".srt")))
    falado = "".join(normal(f) for d in dados for f in d["narracao"])
    if srt != falado:
        k = next((i for i, (a, b) in enumerate(zip(srt, falado)) if a != b), min(len(srt), len(falado)))
        sys.exit(f"o SRT difere do roteiro na letra {k}: SRT ...{srt[k-30:k+30]}... roteiro ...{falado[k-30:k+30]}...")
    sil = silencios(mp3)
    total = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0",
                                  str(mp3)], capture_output=True, text=True, check=True).stdout)

    # limite entre vídeos = a pausa de ~3 s; tem que existir exatamente uma perto de cada começo de vídeo
    pos, comeco = 0, []
    for d in dados:
        comeco.append(pos)
        pos += sum(len(normal(f)) for f in d["narracao"])
    limites = [(0.0, sil[0][1] if sil and sil[0][0] < 0.05 else 0.0)]
    for arq, p in zip(arqs[1:], comeco[1:]):
        cand = [s for s in sil if s[1] - s[0] >= 2.0 and abs(s[1] - tempos[p]) < 2.0]
        if len(cand) != 1:
            sys.exit(f"{arq.stem}: {len(cand)} pausas longas perto de {tempos[p]:.1f}s")
        limites.append(cand[0])
    limites.append((next((s[0] for s in sil if s[1] > total - 0.3), total), total))

    saida = RAIZ / "public" / "audio" / lote
    saida.mkdir(exist_ok=True)
    rel = []
    for n, (arq, d) in enumerate(zip(arqs, dados)):
        ini = max(0.0, limites[n][1] - 0.06)
        fim = min(total, limites[n + 1][0] + 0.2)
        p, inicios, palavras = comeco[n], [], []
        for frase in d["narracao"]:
            t = tempos[p]
            perto = [s for s in sil if abs(s[1] - t) < 0.5]  # encaixa o começo da cena no fim do silêncio
            t = min(perto, key=lambda s: abs(s[1] - t))[1] if perto else t
            inicios.append(max(0.0, t - ini - ANTECIPA))
            for w in frase.split():
                q = len(normal(w))
                if q:
                    palavras.append([max(0, round((tempos[p] - ini) * FPS) - 1), w])
                p += q
        inicios[0] = 0.0
        quadros = [round(x * FPS) for x in inicios] + [round((fim - ini + FIM) * FPS)]
        dur = [b - a for a, b in zip(quadros, quadros[1:])]
        if min(dur) < 24 or not 18 < fim - ini < 75:
            sys.exit(f"{arq.stem}: tempos estranhos {dur} ({fim - ini:.1f}s)")
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", f"{ini:.3f}", "-t", f"{fim - ini:.3f}", "-i", str(mp3),
                        "-b:a", "160k", str(saida / f"{arq.stem}.mp3")], check=True)
        d.update(audio=f"audio/{lote}/{arq.stem}.mp3", duracoes=dur, palavras=palavras)
        gravar(arq, d)
        rel.append((sum(len(normal(f)) for f in d["narracao"]) / (fim - ini), arq.stem, fim - ini))
    durs = [x[2] for x in rel]
    print(f"{len(rel)} cortes | áudio {total / 60:.1f} min | vídeos de {min(durs):.1f}s a {max(durs):.1f}s")
    rel.sort()
    for r in rel[:3] + rel[-3:]:
        print(f"  ritmo {r[0]:.1f} letras/s  {r[1]}  {r[2]:.1f}s")


def um(lote, arq):
    fila = RAIZ / "postagem" / "fila" / lote
    mp4, png = fila / f"{arq.stem}.mp4", fila / f"{arq.stem}.png"
    if not mp4.exists():
        tmp = RAIZ / "out" / lote / f"{arq.stem}.mp4"
        rodar([sys.executable, str(RAIZ / "scripts" / "render.py"), str(arq), str(tmp)])
        shutil.move(tmp, mp4)
    if not png.exists():
        npx = "npx.cmd" if sys.platform == "win32" else "npx"
        rodar([npx, "remotion", "still", "src/index.ts", "CapaHistoria", str(png), f"--props={arq}", "--log=error"])
    (fila / f"{arq.stem}.txt").write_text(ler(arq)["legenda"], encoding="utf-8")
    print("pronto", arq.stem, flush=True)


def render(lote):
    (RAIZ / "postagem" / "fila" / lote).mkdir(parents=True, exist_ok=True)
    with ThreadPoolExecutor(2) as p:
        list(p.map(lambda a: um(lote, a), receitas(lote)))
    print("TUDO PRONTO")


if __name__ == "__main__":
    sys.stdout.reconfigure(errors="replace")
    {"roteiros": roteiros, "narrar": _narrar, "cortar": cortar, "render": render}[sys.argv[1]](sys.argv[2])
