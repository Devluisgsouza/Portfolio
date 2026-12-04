"""Gera as versões web da foto de perfil, sem alterar o original.

Uso (Python 3.12 com pillow, numpy e rembg[cpu]):
    python scripts/tratar-foto.py images/EuPerfil.jpg public/imagens/retrato

Saídas:
    recorte.webp  foto real sem fundo (seção Sobre)
    mapa.png      mapa pequeno de brilho + alfa lido pelo retrato em partículas
    pontos.webp   retrato em pontos estático (celular, movimento reduzido, fallback)
    pontos-og.png mesma arte, base da imagem de compartilhamento
"""
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageOps
from rembg import new_session, remove

origem = Path(sys.argv[1])
destino = Path(sys.argv[2])
destino.mkdir(parents=True, exist_ok=True)

foto = Image.open(origem).convert("RGB")
# Enquadramento: cabeça, mão no queixo e ombros.
recorte = foto.crop((210, 290, 830, 910)).resize((900, 900), Image.LANCZOS)

pessoa = remove(recorte, session=new_session("birefnet-portrait"))
alfa = np.asarray(pessoa.split()[-1]).astype(np.float32)

# O modelo deixa um pedaço do sofá preto atrás do braço (canto inferior direito).
# Medido: o sofá tem luminância < 15 e o braço ~140. Ali, o que for quase preto sai.
lum = np.asarray(recorte.convert("L")).astype(np.float32)
yy, xx = np.mgrid[0:900, 0:900]
regiao_sofa = ((xx > 610) & (yy > 420)) | ((xx > 500) & (yy > 790))
sofa = regiao_sofa & (lum < 40)
alfa[sofa] = 0
alfa_img = Image.fromarray(alfa.astype(np.uint8)).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(1.2))
pessoa.putalpha(alfa_img)
pessoa.save(destino / "recorte.webp", quality=86, method=6)

# Brilho equalizado só dentro da pessoa, com reforço de contraste local
# para olhos, barba e mão não se perderem no branco da camisa.
mascara = alfa_img.point(lambda v: 255 if v > 128 else 0)
cinza = np.asarray(ImageOps.equalize(recorte.convert("L"), mask=mascara)).astype(np.float32) / 255
cinza = cinza ** 0.85
borrado = np.asarray(Image.fromarray((cinza * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(14))).astype(np.float32) / 255
cinza = np.clip(cinza + 1.1 * (cinza - borrado), 0, 1)

# Mapa: R = brilho, A = presença. 180 px bastam para ~12 mil partículas.
lado = 180
mapa = Image.merge("LA", (
    Image.fromarray((cinza * 255).astype(np.uint8)).resize((lado, lado), Image.LANCZOS),
    alfa_img.resize((lado, lado), Image.LANCZOS),
))
mapa.save(destino / "mapa.png", optimize=True)

# Versão estática em pontos, nas cores Lavender.
FUNDO = (11, 7, 24)
ESCURO = np.array([108, 68, 217], np.float32)   # #6C44D9
CLARO = np.array([245, 242, 255], np.float32)   # #F5F2FF
MEIO = np.array([188, 166, 255], np.float32)    # #BCA6FF


def desenhar(tamanho: int, passo: int, fundo: tuple[int, int, int] | None) -> Image.Image:
    escala = tamanho / 900
    tela = Image.new("RGBA", (tamanho, tamanho), fundo + (255,) if fundo else (0, 0, 0, 0))
    pincel = ImageDraw.Draw(tela)
    a = np.asarray(alfa_img).astype(np.float32) / 255
    for y in range(passo // 2, 900, passo):
        for x in range(passo // 2, 900, passo):
            if a[y, x] < 0.5:
                continue
            v = float(cinza[y, x])
            raio = (0.7 + v * passo * 0.5) * escala
            cor = ESCURO + (MEIO - ESCURO) * min(v * 1.6, 1) if v < 0.62 else MEIO + (CLARO - MEIO) * ((v - 0.62) / 0.38)
            cx, cy = x * escala, y * escala
            pincel.ellipse((cx - raio, cy - raio, cx + raio, cy + raio), fill=tuple(int(c) for c in cor) + (255,))
    return tela


desenhar(900, 7, None).save(destino / "pontos.webp", quality=88, method=6)
desenhar(630, 7, FUNDO).convert("RGB").save(destino / "pontos-og.png", optimize=True)
print("ok")
