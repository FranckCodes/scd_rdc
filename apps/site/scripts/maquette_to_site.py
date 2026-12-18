# Convertit la maquette « Site complet · A » (fichiers A-*.dc.html) en pages du site Next.
# Copie exacte : le HTML de chaque plan de travail (ordinateur + mobile) est repris tel quel ;
# seuls changent les adresses d'images (/_blob/… → /maquette/…), les liens (« # » → vraies pages),
# l'animation du logo (remplacée par le logo fixe) et le menu mobile (rendu actif).
# Usage : python -I -X utf8 maquette_to_site.py <dossier maquette> <dossier photos> <apps/site>
import re
import shutil
import sys
from pathlib import Path

SRC, PHOTOS_DIR, SITE = (Path(a) for a in sys.argv[1:4])
# Icônes d'illustration (icones.py, à côté de ce script)
import importlib.util as _iu
_spec = _iu.spec_from_file_location('icones', Path(__file__).with_name('icones.py'))
icones = _iu.module_from_spec(_spec); _spec.loader.exec_module(icones)

PHOTO_BLOBS = {
    '542fdf49cd17ea83712f47d9b3373851': 'accueil', '1b09432d5f9ca8aa4212bd14a5e48bab': 'apropos',
    '72aee18858934e4b5e965e3f8331cac2': 'programme', 'cf92d17079dbc117ccc68a66e26d7977': 'salon',
    'd2403105b7aeb38314839ca00575a30e': 'trophees', 'e32355a149af18845adb879b444665ce': 'partenariats',
    'fd767a2317f38b5fb403ae1c2d2be3be': 'cooperation', '56604396fdc02a37cc6e652f9b26e854': 'participer',
    '44e6d372723042060d31613d2be23469': 'formulaire', '636d4159337d51e92e9f2067b06eacfb': 'actualites',
    'e11e8587a30142d3dbcf562dd64c8a28': 'presse', '16b9cefb7994516cc0fb68d0b1a171e0': 'mediatheque',
    '4e5890a70b516c4acf862e32f0fd9b0a': 'gouvernance', '6fb895020337f0610459d4902dc3fd58': 'infos',
}
LOGO_BLOB = '6d2b49d5e9a1153daa5b40529f163cf0'
SLOT_PHOTOS = {
    'Photo : acteurs réunis (photo réelle RDC)': ('acteurs', 'Réunion de travail autour d’une table, drapeaux de la RDC et de l’Union africaine'),
}
SLOT_PHOTOS['Photo : acteurs réunis'] = SLOT_PHOTOS['Photo : acteurs réunis (photo réelle RDC)']  # version mobile
for _t, _k, _a in [('Forum national', 'comp-forum', 'Salle de conférence en séance plénière'),
                   ('Salon des projets', 'comp-salon', 'Habitants et enfants autour d’une nouvelle pompe à eau'),
                   ('Agora citoyenne', 'comp-agora', 'Jeunes réunis dans un champ, se passant la récolte'),
                   ('Laboratoire des solutions', 'comp-labo', 'Visite technique : responsables en casque devant des écrans de contrôle'),
                   ('Trophées de la coopération', 'comp-trophees', 'Agricultrice souriante tenant sa récolte dans un champ de maïs')]:
    for _h in set(re.findall(r'<h3[^>]*>' + _t + '</h3>', ''.join(p.read_text(encoding='utf-8') for p in SRC.glob('A-Accueil*.dc.html')))):
        SLOT_PHOTOS['Photo' + _h] = (_k, _a)
LOGOS = [('cabinet-debre', 'Cabinet Debré'), ('cbs-sarl', 'CBS SARL'), ('nkosi-advisory', 'Nkosi Advisory')]
LOGOS_DIR = PHOTOS_DIR.parent / 'logos'
SOCIAL = [
    ('Facebook', 'https://www.facebook.com/share/1KYFGGsNr6/'),
    ('Instagram', 'https://www.instagram.com/semainecooperation/'),
    ('LinkedIn', 'https://www.linkedin.com/company/semaine-de-la-cooperation-au-developpement-rdc/'),
    ('X', 'https://x.com/SCDRDC'),
]

# Plan de travail → adresse(s) et titre de la page
PAGES = [
    ('Accueil', [''], None),
    ('Apropos', ['a-propos'], 'À propos'),
    ('Programme', ['programme'], 'Programme'),
    ('Salon', ['salon'], 'Salon des projets'),
    ('Trophees', ['trophees'], 'Trophées de la coopération'),
    ('Partenariats', ['partenariats'], 'Partenariats'),
    ('Cooperation', ['cooperation'], 'Coopération internationale'),
    ('Participer', ['participer'], 'Participer'),
    ('Formulaire', ['participer/formulaire'], 'Participer › formulaire'),
    ('Actualites', ['actualites'], 'Actualités'),
    ('Article', ['actualites/article'], 'Article'),
    ('Presse', ['presse'], 'Presse'),
    ('Mediatheque', ['mediatheque'], 'Médiathèque'),
    ('Gouvernance', ['gouvernance'], 'Gouvernance'),
    ('InfosPratiques', ['infos-pratiques'], 'Infos pratiques'),
    ('Legal', ['mentions-legales', 'confidentialite', 'accessibilite'], 'Mentions légales · Confidentialité · Accessibilité'),
]

FORM = '/fr/participer/formulaire'
EXACT = {
    '': '/fr', 'Accueil': '/fr', 'À propos': '/fr/a-propos', 'En savoir plus': '/fr/a-propos',
    'Programme': '/fr/programme', 'Voir le programme': '/fr/programme',
    'Salon des projets': '/fr/salon', 'Trophées': '/fr/trophees', 'Partenariats': '/fr/partenariats',
    'Presse': '/fr/presse', 'Actualités': '/fr/actualites', 'Médiathèque': '/fr/mediatheque',
    'Gouvernance': '/fr/gouvernance', 'Gouvernance et organisation': '/fr/gouvernance',
    'Coopération internationale': '/fr/cooperation', 'Infos pratiques': '/fr/infos-pratiques',
    'Mentions légales': '/fr/mentions-legales', 'Confidentialité': '/fr/confidentialite', 'Accessibilité': '/fr/accessibilite',
    'Participer': '/fr/participer', '← Toutes les démarches': '/fr/participer',
    '[Titre de l’article]': '/fr/actualites/article',
    'SCD-RDC DATA': '__DATA_URL__', 'Découvrir la plateforme': '__DATA_URL__',
    'contact@scd-rdc.org': 'mailto:contact@scd-rdc.org', 'Écrire à l’organisation': 'mailto:contact@scd-rdc.org',
}
PREFIX = [
    ('Manifester son intérêt', FORM), ('Exposer un projet', FORM), ('Proposer une contribution', FORM),
    ('Devenir partenaire', FORM), ('Demander une accréditation', FORM), ('Accréditation presse', FORM),
    ('Annoncer une délégation', FORM), ('Photos officielles', '/fr/mediatheque'),
    ('Institutions publiques', '/fr/participer'), ('Partenaires internationaux', '/fr/participer'),
    ('Secteur privé', '/fr/participer'), ('Société civile', '/fr/participer'),
    ('Milieux scientifiques', '/fr/participer'), ('Citoyens et médias', '/fr/participer'),
]
unmapped = {}


def link_for(text):
    t = re.sub(r'<[^>]+>', '', text)
    t = re.sub(r'\s+', ' ', t).strip()
    key = re.sub(r'\s*[→↗]$', '', t).strip()
    if key in EXACT:
        return EXACT[key]
    for p, target in PREFIX:
        if key.startswith(p):
            return target
    if 'Village sectoriel' in key:
        return '/fr/salon'
    unmapped[key] = unmapped.get(key, 0) + 1
    return None


def fix_links(html):
    def repl(m):
        attrs, inner = m.group(1), m.group(2)
        target = link_for(inner)
        if target is None:
            return m.group(0)
        return f'<a{attrs.replace(chr(34) + "#" + chr(34), chr(34) + target + chr(34), 1)}>{inner}</a>'
    return re.sub(r'<a( [^>]*href="#"[^>]*)>(.*?)</a>', repl, html, flags=re.S)


LOGO_IMG = ('<img src="/maquette/logo.png" alt="Semaine de la Coopération au Développement, République démocratique du Congo" '
            'style="display: block; width: 100%; height: auto">')


def body_of(path, suffix, module=''):
    s = path.read_text(encoding='utf-8')
    s = s[s.index('<x-dc>') + 6:s.index('</x-dc>')]
    s = re.sub(r'<helmet>.*?</helmet>', '', s, flags=re.S).strip()
    # Racine : largeur fixe du plan de travail mobile → toute la largeur
    s = s.replace('<div style="width: 390px;', '<div style="width: 100%;', 1)
    # Animation du logo → logo officiel fixe (la charte interdit de l'animer nous-mêmes)
    s = re.sub(r'<div class="logo-stage \{\{stageClass\}\}">.*?</div>\s*</div>', LOGO_IMG + '</div>', s, flags=re.S)
    s = re.sub(r'<button type="button" onClick="\{\{ toggle \}\}".*?</button>', '', s, flags=re.S)
    s = re.sub(r'<span[^>]*>Maquette de principe · vidéo finale par le graphiste</span>', '', s)
    # Mentions « Image d’illustration · Photo : … / Unsplash » sur les photos de fond : retirées (demande du 18/12/2026)
    s = re.sub(r'<span[^>]*>Image d’illustration · Photo : [^<]*</span>', '', s)
    assert '{{' not in s and '<sc-' not in s, path
    # Images
    for blob, key in PHOTO_BLOBS.items():
        s = s.replace(f'/_blob/{blob}', f'/maquette/{key}.jpg')
    s = s.replace(f'/_blob/{LOGO_BLOB}', '/maquette/logo.png')
    assert '/_blob/' not in s, path
    # Identifiants (motifs SVG) : uniques par version, sinon la version cachée masquerait l'autre
    for i in set(re.findall(r'id="([^"]+)"', s)):
        s = s.replace(f'id="{i}"', f'id="{i}{suffix}"').replace(f'url(#{i})', f'url(#{i}{suffix})')
    # Cases « Photo » de l'accueil : photos RDC fournies le 18/12/2026 (texte de la case → image, texte alternatif)
    def slot_photo(m):
        style, label, after = m.group(1), m.group(2), m.group(3) or ""
        key, alt = SLOT_PHOTOS.get(label + after, SLOT_PHOTOS.get(label, (None, None)))
        if not key:
            return m.group(0)
        keep = ';'.join(d for d in style.split(';') if d.split(':')[0].strip() in ('width', 'height', 'aspect-ratio', 'border-radius', 'min-height', 'flex', 'grid-row', 'grid-column', 'margin'))
        return f'<img src="/maquette/{key}.jpg" alt="{alt}" loading="lazy" style="{keep}; display: block; object-fit: cover; background: #e3e8ec">{after}'
    s = re.sub(r'<div data-picture-slot="" style="([^"]*)">([^<]*)</div>(<h3[^>]*>[^<]*</h3>)?', slot_photo, s)
    # Logos des organisateurs et partenaires (fournis le 18/12/2026) : dans les premières cases « Logo » de l'accueil
    # et « Logo partenaire » de la page Partenariats, sur fond blanc ; les cases restantes restent vides
    for label in ('Logo', 'Logo partenaire'):
        it = iter(LOGOS)
        def logo(m):
            nxt = next(it, None)
            if not nxt:
                return m.group(0)
            key, name = nxt
            style = re.sub(r'background: #[0-9a-f]+', 'background: #ffffff', m.group(1))
            if 'background' not in style:
                style += '; background: #ffffff'
            if 'border:' not in style:
                style += '; border: 1px solid #e3e8ec'
            return (f'<div style="{style}"><img src="/maquette/logo-{key}.png" alt="{name}" loading="lazy" '
                    f'style="display: block; max-width: 82%; max-height: 72%; width: auto; height: auto; object-fit: contain"></div>')
        s = re.sub(r'<div data-picture-slot="contain" style="([^"]*)">' + label + '</div>', logo, s)
    # Case « Symbole seul (fichier officiel) » d'À propos : l'empreinte extraite du logo officiel, sans modification
    def symbole(m):
        style = m.group(1).replace('background: #e3e8ec', 'background: #ffffff; border: 1px solid #e3e8ec')
        return (f'<div style="{style}"><img data-reveal="zoom" src="/maquette/symbole-empreinte.png" '
                f'alt="Symbole de la SCD-RDC : une empreinte digitale dessinant la carte de la RDC" '
                f'style="display: block; width: 78%; height: auto"></div>')
    s = re.sub(r'<div data-picture-slot="contain" style="([^"]*)">Symbole seul \(fichier officiel\)</div>', symbole, s)
    s = s.replace(' data-picture-slot="contain"', '').replace(' data-picture-slot=""', '')
    # Case « Carte des 26 provinces » (bloc SCD-RDC DATA de l'accueil) : carte de la RDC (demande du 18/12/2026)
    s = re.sub(r'<div style="aspect-ratio: 4 / 3;[^"]*">Carte des 26 provinces</div>',
               '<figure style="margin: 0; display: flex; flex-direction: column; gap: 8px">'
               '<img src="/maquette/carte-rdc.svg" data-anime="/maquette/carte-rdc-anime.svg" alt="Carte des 26 provinces de la République démocratique du Congo, Kinshasa en jaune" '
               'style="display: block; width: 100%; aspect-ratio: 4 / 3; object-fit: contain">'
               '<figcaption style="font-size: 12px; line-height: 1.4; color: #b0bfcc">Tracé des provinces : '
               '<a href="https://www.geoboundaries.org/" style="color: #b0bfcc">geoBoundaries</a>, © '
               '<a href="https://www.openstreetmap.org/copyright" style="color: #b0bfcc">contributeurs OpenStreetMap</a> (ODbL)</figcaption></figure>', s)
    s = fix_links(s)
    # Animations, phase 3 : flèches des liens isolées pour glisser au survol (styles.css, [data-fleche])
    s = re.sub(r'\s?([→↗])</a>', lambda m: f' <span data-fleche="{"diag" if m.group(1) == "↗" else ""}" aria-hidden="true">{m.group(1)}</span></a>', s)
    s = re.sub(r'<span aria-hidden="true">([→↗])</span>', lambda m: f'<span data-fleche="{"diag" if m.group(1) == "↗" else ""}" aria-hidden="true">{m.group(1)}</span>', s)
    # Icônes d'illustration au-dessus du titre des cartes (demande du 18/12/2026)
    for titre, nom in icones.ICONES.get(module, {}).items():
        s, n = re.subn(r'(<(?:div|a|article)\b[^>]*>\s*)(<(h3|strong)\b[^>]*>' + re.escape(titre) + r'</\3>)',
                       lambda m: m.group(1) + icones.svg(nom) + m.group(2), s)
        ICON_COUNT[(module, suffix)] = ICON_COUNT.get((module, suffix), 0) + n
    # Réseaux sociaux officiels (fournis le 18/12/2026) : à la place de « @SCDRDC » dans le pied de page
    def socials(m):
        style = re.sub(r';?\s*color: #[0-9a-f]+', '', m.group(1)).strip('; ')
        attr = f' style="{style}"' if style else ''
        return ''.join(f'<a href="{url}" target="_blank" rel="noopener noreferrer"{attr}>{name}</a>' for name, url in SOCIAL)
    s = re.sub(r'<span style="([^"]*)">@SCDRDC[^<]*</span>', socials, s)
    # Bouton du menu mobile : rendu actif (voir MaquetteMenu.tsx)
    s = s.replace('<button type="button" aria-label="Ouvrir le menu" aria-expanded="false"',
                  '<button type="button" data-menu-toggle aria-controls="menu-mobile" aria-label="Ouvrir le menu" aria-expanded="false"')
    # Lien d'évitement : le contenu commence juste après l'en-tête
    s = re.sub(r'(</header>\s*<)(section|div|main|article)', lambda m: f'{m.group(1)}{m.group(2)} id="contenu{suffix}"', s, count=1)
    return s


def ts_string(html):
    return '`' + html.replace('\\', '\\\\').replace('`', '\\`').replace('${', '\\${') + '`'


out_dir = SITE / 'src' / 'maquette'
shutil.rmtree(out_dir, ignore_errors=True)
out_dir.mkdir(parents=True)
pub = SITE / 'public' / 'maquette'
shutil.rmtree(pub, ignore_errors=True)
pub.mkdir(parents=True)
for key in [*PHOTO_BLOBS.values(), *{k for k, _ in SLOT_PHOTOS.values()}]:
    shutil.copyfile(PHOTOS_DIR / f'{key}.jpg', pub / f'{key}.jpg')
shutil.copyfile(SITE / 'public' / 'brand' / 'logo-transparent.png', pub / 'logo.png')
shutil.copyfile(PHOTOS_DIR.parent / 'carte' / 'carte-rdc.svg', pub / 'carte-rdc.svg')


def carte_animee(svg):
    """Animations, phase 4 : version animée de la carte (chargée par MaquetteReveal quand la carte arrive à l'écran).
    Les 26 provinces s'allument l'une après l'autre en partant de Kinshasa ; puis un anneau jaune pulse trois fois
    autour de Kinshasa et s'arrête. L'image finale est identique à la carte fixe."""
    pts = lambda d: [tuple(map(float, xy.split(','))) for xy in re.findall(r'-?\d+\.?\d*,-?\d+\.?\d*', d)]
    kx, ky = map(float, re.search(r'<circle cx="([\d.]+)" cy="([\d.]+)"', svg).groups())
    paths = list(re.finditer(r'<path d="([^"]+)"', svg))
    def dist(m):
        c = pts(m.group(1)); x = sum(p[0] for p in c) / len(c); y = sum(p[1] for p in c) / len(c)
        return (x - kx) ** 2 + (y - ky) ** 2
    ordre = {m.start(): i for i, m in enumerate(sorted(paths, key=dist))}
    out, last = [], 0
    for m in paths:
        out.append(svg[last:m.start()])
        out.append(f'<path style="animation-delay:{ordre[m.start()] * 75}ms" d="{m.group(1)}"')
        last = m.end()
    svg = ''.join(out) + svg[last:]
    fin = len(paths) * 75 + 500
    style = ('<style>'
             'path{animation:allume 700ms ease-out both}'
             '@keyframes allume{from{fill-opacity:.12;stroke-opacity:.15}55%{fill-opacity:1;stroke-opacity:1;stroke-width:3}to{fill-opacity:1;stroke-opacity:1}}'
             f'circle,text{{animation:apparait 500ms {fin - 300}ms ease-out both}}'
             '@keyframes apparait{from{opacity:0}to{opacity:1}}'
             f'.pouls{{transform-box:fill-box;transform-origin:center;animation:pouls 1600ms {fin}ms ease-out 3 both}}'
             '@keyframes pouls{from{transform:scale(1);opacity:.9}to{transform:scale(5);opacity:0}}'
             '@media (prefers-reduced-motion:reduce){*{animation:none!important}.pouls{display:none}}'
             '</style>')
    svg = svg.replace('<path', style + '<path', 1)
    svg = svg.replace('<circle ', f'<circle class="pouls" cx="{kx}" cy="{ky}" r="7" fill="none" stroke="#e8cf34" stroke-width="3"/><circle ', 1)
    return svg

(pub / 'carte-rdc-anime.svg').write_text(carte_animee((PHOTOS_DIR.parent / 'carte' / 'carte-rdc.svg').read_text(encoding='utf-8')), encoding='utf-8', newline='\n')
shutil.copyfile(PHOTOS_DIR.parent / 'symbole' / 'symbole-empreinte.png', pub / 'symbole-empreinte.png')
for key, _ in LOGOS:
    shutil.copyfile(LOGOS_DIR / f'{key}.png', pub / f'logo-{key}.png')

ICON_COUNT = {}
entries = []
for name, routes, title in PAGES:
    module = name[0].lower() + name[1:]
    desktop = body_of(SRC / f'A-{name}.dc.html', '', module)
    mobile = body_of(SRC / f'A-{name}-mobile.dc.html', '-m', module)
    (out_dir / f'{module}.ts').write_text(
        f'// Généré par maquette_to_site.py depuis A-{name}.dc.html et A-{name}-mobile.dc.html — ne pas modifier à la main.\n'
        f'export const desktop = {ts_string(desktop)}\n\nexport const mobile = {ts_string(mobile)}\n',
        encoding='utf-8', newline='\n')
    for r in routes:
        entries.append((r, title, module))

# Menu mobile ouvert (A-Menu-mobile) : seulement le panneau bleu, sous l'en-tête
menu = body_of(SRC / 'A-Menu-mobile.dc.html', '-menu')
panel = menu[menu.index('</header>') + len('</header>'):].strip()
panel = panel[:panel.rindex('</div>')].strip()  # retire la racine
(out_dir / 'menu.ts').write_text(
    '// Généré par maquette_to_site.py depuis A-Menu-mobile.dc.html — ne pas modifier à la main.\n'
    f'export const menuPanel = {ts_string(panel)}\n', encoding='utf-8', newline='\n')

lines = ['// Généré par maquette_to_site.py — ne pas modifier à la main.',
         '// Adresse (sans /fr) → plan de travail de la maquette « Site complet · A ».',
         'export const ROUTES: Record<string, { title: string | null; load: () => Promise<{ desktop: string; mobile: string }> }> = {']
for r, title, module in entries:
    t = 'null' if title is None else repr(title).replace("'", '"') if '"' not in title else repr(title)
    lines.append(f"  '{r}': {{ title: {t}, load: () => import('./{module}') }},")
lines.append('}')
(out_dir / 'routes.ts').write_text('\n'.join(lines) + '\n', encoding='utf-8', newline='\n')

print(len(entries), 'adresses ;', 'liens non branchés :')
for k, n in sorted(unmapped.items()):
    print(f'  {n:3} {k}')
print('icônes :', {f'{m}{v}': n for (m, v), n in ICON_COUNT.items() if n})
