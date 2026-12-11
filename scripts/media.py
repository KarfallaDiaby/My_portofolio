#!/usr/bin/env python3
"""Build web images for the portfolio from the original design files.

Usage: python3 scripts/media.py <source-root>
<source-root> holds the copied folders "02_Projets/..." and "Design/Graphic design/...".
Writes public/work/<slug>/<n>.webp (+ -thumb.webp) and src/content/media.json.
"""
import json, os, shutil, subprocess, sys, tempfile
from PIL import Image

SRC = sys.argv[1] if len(sys.argv) > 1 else '/mnt/user-data/uploads'
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'public', 'work')
GD = 'Design/Graphic design'
P = '02_Projets'
TMP = tempfile.mkdtemp()


def pdf_page(path, page, width=2000):
    base = os.path.join(TMP, f'p{abs(hash((path, page)))}')
    subprocess.run(['pdftoppm', '-png', '-f', str(page), '-l', str(page), '-scale-to-x', str(width), '-scale-to-y', '-1',
                    os.path.join(SRC, path), base], check=True)
    out = [f for f in os.listdir(TMP) if f.startswith(os.path.basename(base))]
    return Image.open(os.path.join(TMP, sorted(out)[0]))


def src_img(path):
    return Image.open(os.path.join(SRC, path))


def flat(img, bg=(242, 239, 233)):
    if img.mode in ('RGBA', 'LA', 'P'):
        img = img.convert('RGBA')
        base = Image.new('RGBA', img.size, bg + (255,))
        base.alpha_composite(img)
        return base.convert('RGB')
    return img.convert('RGB')


def crop_frac(img, top, bottom):
    h = img.height
    return img.crop((0, int(h * top), img.width, int(h * bottom)))


manifest = {}


def save(slug, items):
    d = os.path.join(OUT, slug)
    shutil.rmtree(d, ignore_errors=True)
    os.makedirs(d, exist_ok=True)
    rows = []
    for n, (img, alt) in enumerate(items, 1):
        img = flat(img)
        full = img.copy()
        full.thumbnail((2000, 2600 if img.height > img.width * 1.6 else 2000), Image.LANCZOS)
        name = f'{n:02d}'
        full.save(os.path.join(d, name + '.webp'), 'WEBP', quality=80, method=6)
        th = img.copy()
        th.thumbnail((960, 960 * 3), Image.LANCZOS)
        th.save(os.path.join(d, name + '-thumb.webp'), 'WEBP', quality=76, method=6)
        rows.append({'src': f'work/{slug}/{name}.webp', 'thumb': f'work/{slug}/{name}-thumb.webp',
                     'w': full.width, 'h': full.height, 'alt': alt})
    manifest[slug] = rows
    print(slug, len(rows))


# Veru: pages of the brand book
VB = f'{P}/Veru/Veru Brand book v0.9.pdf'
save('veru', [(pdf_page(VB, n), a) for n, a in [
    (1, "Couverture du brand book Veru : l’infrastructure de confiance du commerce numérique"),
    (8, 'Le symbole : une coche et une boîte en un seul signe'),
    (9, 'Construction du symbole dans une grille de 7 × 7'),
    (10, 'Trois versions, un seul dessin'),
    (12, 'Le fond décide de la version'),
    (14, 'Le sceau « Verified for you by Veru »'),
    (16, 'Palette : bleu Veru, marine, lime, aqua, glacier, gris'),
    (18, 'La lisibilité se mesure : contrastes vérifiés'),
    (19, 'Typographies Chakra Petch et Barlow'),
    (21, 'Le motif plein et le motif filaire'),
    (22, 'Une icône, trois découpes'),
    (23, 'Direction photo : la personne sort du cadre'),
    (25, "Icône d’application sur l’écran d’accueil"),
    (26, 'Application sur les objets'),
    (27, 'Papeterie'),
    (28, 'Réseaux sociaux'),
    (29, 'Colis et sceau'),
    (31, 'Signature de fin du brand book'),
]])

# ZaLaMa: logo, app icon, identity audit (zalama-logo.png is the white logo rendered on #0524DD)
ZA = f'{P}/ZaLaMa/Apps/audit-identite/rapport.pdf'


def box(img, l, t, r, b):
    return img.crop((int(img.width * l), int(img.height * t), int(img.width * r), int(img.height * b)))


def dark_box(img, thr=40, pad=3):
    """Crop to the dark panel of a page (rows and columns mostly darker than thr)."""
    import numpy as np
    a = np.asarray(img.convert('L')) < thr
    ys = np.where(a.mean(1) > 0.5)[0]
    xs = np.where(a.mean(0) > 0.5)[0]
    if not len(ys) or not len(xs):
        return img
    return img.crop((int(xs[0]) + pad, int(ys[0]) + pad, int(xs[-1]) - pad, int(ys[-1]) - pad))


ZLOGO = os.environ.get('ZALAMA_LOGO', '/tmp/rev/zalama-logo.png')
save('zalama', [
    (Image.open(ZLOGO), 'Logo ZaLaMa sur son bleu'),
    (src_img(f'{P}/ZaLaMa/Apps/ZaLaMa-mobile/assets/app_launcher1024.png'), "Icône de l’application ZaLaMa"),
    (dark_box(pdf_page(ZA, 1, 2400)), "Audit d’identité : une seule identité pour l’application, le portail partenaire et l’administration"),
])
# Annotated screens of the audit (pages 18 and 20) stay out until the client agrees:
# they critique the live app. To add them back:
#   (box(pdf_page(ZA, 20, 2600), 0.05, 0.335, 0.95, 0.83), 'La même tâche, se connecter, sur les trois interfaces'),
#   (box(pdf_page(ZA, 18, 2600), 0.05, 0.04, 0.95, 0.5), "Captures annotées de l’application mobile"),

# Andy: director’s identity (brand book v1.1 and social kit)
AD = f'{GD}/Andy/05_Livrable/ANDY_Identite-Visuelle_v1.0'
ABB = f'{AD}/01_Brand-Book/ANDY_BrandBook_v1.1.pdf'
AS = f'{AD}/07_Reseaux-Sociaux'
save('andy', [(pdf_page(ABB, n), a) for n, a in [
    (1, "Couverture du brand book d’Andy, réalisateur"),
    (4, '« Less, but better » : la philosophie d\'Andy'),
    (5, 'Trois mots, une signature : contraste, mouvement, lumière'),
    (7, "L’étoile à quatre branches : le long bras horizontal, c’est le mouvement"),
    (8, 'Le wordmark, en italique'),
    (10, 'La signature circulaire « Directed by Andy »'),
    (15, 'Palette : noir, blanc, deux gris et un rouge signal'),
    (18, 'Typographie de titrage GT Sectra Display'),
    (21, 'Langage visuel'),
    (23, 'Grain, lumière et repères de cadrage'),
    (28, 'Titres de films et carton de fin'),
    (30, 'Kit réseaux : annoncer un clip'),
]] + [
    (src_img(f'{AS}/01_Out-now/ANDY_Out-now_Feed_1080x1350.png'), 'Post « Out now », format feed'),
    (src_img(f'{AS}/02_Coming-soon/ANDY_Coming-soon_Feed_1080x1350.png'), 'Post « Coming soon », format feed'),
    (src_img(f'{AS}/03_On-set/ANDY_On-set_Feed_1080x1350.png'), 'Post coulisses, en noir et blanc'),
])

# BEM Conakry: Behance case study
B = f'{GD}/Bem Conakry/Behance'
save('bem-conakry', [(src_img(f'{B}/{f}.jpg'), a) for f, a in [
    ('01_hero', 'BEM Conakry, campagne Rentrée 2026 : social media et print'),
    ('02_contexte', 'Contexte de la campagne'),
    ('03_systeme', 'Une charte, une boîte à outils'),
    ('04_serie_master2', 'Série Master 2'),
    ('05_dans_le_fil', 'Les visuels dans le fil des réseaux'),
    ('06_carrousel_msc', 'Carrousel Master of Science'),
    ('07_carrousel_mage', 'Carrousel MAGE'),
    ('08_iteration', 'Itérations'),
    ('09_jpo_process', 'Journée portes ouvertes : process'),
    ('10_jpo_print', 'Journée portes ouvertes : print'),
    ('11_carrousel_droit', 'Carrousel Droit'),
    ('12_communaute', 'Communauté'),
    ('13_recrutement', 'Recrutement'),
    ('14_papeterie', 'Carte de visite et papeterie'),
    ('15_dossier_candidature', 'Dossier de candidature'),
    ('16_mur', "Mur d’images de la campagne"),
    ('17_merci', 'Merci'),
]])

# Souffle Vital
SV = f'{P}/Souffle Vital/Logo'
save('souffle-vital', [
    (src_img(f'{SV}/Mockups/Souffle vital 3D mockup.jpg'), 'Enseigne Souffle Vital en façade'),
    (pdf_page(f'{SV}/Backups/Souffle vital logo design.ai', 1), 'Logo Souffle Vital, version verticale'),
    (src_img(f'{SV}/Mockups/Best Free 3D Wall Logo MockUp.jpg'), 'Logo en volume dans une salle de réunion'),
    (pdf_page(f'{SV}/Backups/Souffle vital logo design.ai', 3), 'Le symbole Souffle Vital'),
    (src_img(f'{SV}/Mockups/App Icon Mockup with Focus.jpg'), "Icône d’application Souffle Vital"),
    (pdf_page(f'{SV}/Backups/Souffle vital logo design.ai', 2), 'Logo Souffle Vital, version horizontale'),
])

# Dinimba Donnuts
DD = f'{P}/Dinimba Donnuts'
save('dinimba-donnuts', [
    (src_img(f'{DD}/Img/Cup.jpg'), 'Gobelet Dinimba Donnuts'),
    (src_img(f'{DD}/Img/Dinimba Free_Round_Sticker_Mockup_2.jpg'), 'Sticker rond Dinimba Donnuts'),
    (pdf_page(f'{DD}/Dinimba Donnut logo design.ai', 2), 'Badge, couleurs et typographie Chocolate'),
    (pdf_page(f'{DD}/Dinimba Donnut logo design.ai', 1), 'Recherches typographiques Dinimba'),
    (src_img(f'{DD}/Img/sticker print frame.png'), "Planche d’impression des stickers"),
])

# AHMANA Multiservice: one tall presentation, cut at its sections
AH = pdf_page(f'{GD}/AHMANA/PDF/AHMANA Branding.pdf', 1, 2000)
save('ahmana', [
    (crop_frac(AH, 0.0, 0.1), 'Logo AHMANA Multiservice'),
    (crop_frac(AH, 0.1, 0.31), "Philosophie : la coupe d’un tronc d’arbre et une étoile en forme de A"),
    (crop_frac(AH, 0.31, 0.43), 'Couleurs et motif'),
    (crop_frac(AH, 0.43, 0.555), 'Typographies Momo Trust et Satoshi'),
    (crop_frac(AH, 0.555, 0.8), 'Applications : store, application, t-shirt, gobelet'),
    (crop_frac(AH, 0.8, 1.0), 'Merchandising : sac'),
])

# Diamila Market
DM = pdf_page(f'{GD}/Diamila Market/Documentations/Diamila Market design presentation.pdf', 1, 2000)
save('diamila-market', [
    (crop_frac(DM, 0.0, 0.2), 'Logo Diamila Market'),
    (crop_frac(DM, 0.2, 0.444), 'Philosophie : un panier moderne, une calebasse et des ailes'),
    (crop_frac(DM, 0.444, 0.798), 'Couleurs, motif et typographies Makalo et Satoshi'),
    (crop_frac(DM, 0.798, 1.0), 'Merchandising : sac'),
])

# 58Prod
save('58prod', [
    (pdf_page(f'{GD}/58Prod/Mockups/58Prod Logo presentation.pdf', 1), 'Présentation du logo 58Prod'),
])

# Empire Events
EE = f'{GD}/Empire events/Full Lockup/Horizontale Disposition/4x'
save('empire-events', [
    (src_img(f'{EE}/Asset 17@4x-100.jpg'), 'Logo Empire Events, version horizontale'),
    (src_img(f'{EE}/Asset 16@4x-100.jpg'), 'Logo Empire Events, version inversée'),
])

with open(os.path.join(ROOT, 'src', 'content', 'media.json'), 'w') as f:
    json.dump(manifest, f, ensure_ascii=False, indent=1)
print('done')
