"""Renderiza um Reel a partir de um JSON de vídeo e normaliza o volume para redes sociais (-14 LUFS).

Uso:  python scripts/render.py videos/nariz-superpoder.json
Saída: out/<nome>.mp4
"""
import json
import subprocess
import sys
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
receita = Path(sys.argv[1]).resolve()
nome = receita.stem
final = Path(sys.argv[2]).resolve() if len(sys.argv) > 2 else RAIZ / "out" / f"{nome}.mp4"
bruto = final.with_suffix(".bruto.mp4")
final.parent.mkdir(parents=True, exist_ok=True)

COMPOSICAO = {"vocesabia": "VoceSabia", "historia": "Historia"}
modelo = json.loads(receita.read_text(encoding="utf-8")).get("modelo", "vocesabia")

npx = "npx.cmd" if sys.platform == "win32" else "npx"
subprocess.run(
    [npx, "remotion", "render", "src/index.ts", COMPOSICAO[modelo], str(bruto), f"--props={receita}", "--log=error"],
    cwd=RAIZ, check=True,
)
subprocess.run(
    ["ffmpeg", "-v", "error", "-y", "-i", str(bruto),
     # ≈4,5 Mbps em yuv420p: o upload direto do Instagram recusa arquivos grandes (ver postar.py)
     "-c:v", "libx264", "-preset", "medium", "-crf", "21", "-maxrate", "4500k", "-bufsize", "9000k",
     "-pix_fmt", "yuv420p", "-profile:v", "high",
     "-af", "loudnorm=I=-14:TP=-1.5:LRA=11", "-ar", "48000", "-c:a", "aac", "-b:a", "192k",
     "-movflags", "+faststart", str(final)],
    check=True,
)
bruto.unlink()
print(f"Pronto: {final}")
