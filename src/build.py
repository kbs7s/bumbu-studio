"""Builds ../index.html from the text files here plus the installed Bambu Studio resources."""
import json, os, re, glob, base64, io, sys
from PIL import Image
R = 'C:/Program Files/Bambu Studio/resources/'
IM = R + 'images/'
here = os.path.dirname(os.path.abspath(__file__))
rd = lambda f: open(os.path.join(here, f), encoding='utf8').read()
icons, errors = {}, []

def icon(name):
    if not name or name in icons: return name
    p = IM + name + '.svg'
    if not os.path.exists(p): errors.append('icon ' + name); return ''
    s = open(p, encoding='utf8').read()
    s = re.sub(r'<\?xml.*?\?>|<!--.*?-->|<!DOCTYPE.*?>', '', s, flags=re.S).strip()
    icons[name] = 'data:image/svg+xml;base64,' + base64.b64encode(s.encode()).decode()
    return name

def split(line):
    return [x.replace('\0', '|').strip() for x in line.replace('\\|', '\0').split('|')]

optsets, cur = {}, None
for l in rd('optsets.txt').splitlines():
    if l.startswith('='): cur = optsets[l[1:]] = []; continue
    if l: v, e, a, de, da, ic = split(l); cur.append([v, e, a, de, da, icon(ic)])

def parse(*files):
    pages, last = [], None
    for f in files:
        for n, l in enumerate(rd(f).splitlines(), 1):
            if not l.strip(): continue
            if l.startswith('## '): i, e, a = split(l[3:]); pages.append(dict(id=i, e=e, a=a, g=[])); continue
            if l.startswith('@ '): ic, e, a = split(l[2:]); pages[-1]['g'].append(dict(ic=icon(ic), e=e, a=a, r=[])); continue
            if l.startswith('+'):
                a, e = split(l[1:]); last['ta'], last['te'] = a, e; continue
            if l.startswith('='): last['set'] = l[1:]; continue
            if l.startswith('~'):
                p = split(l[1:]); last.setdefault('o', []).append((p + [''] * 5)[:5] + ['']); continue
            p = split(l)
            if len(p) != 9: errors.append(f'{f}:{n} has {len(p)} fields'); continue
            k, t, d, u, fl, e, a, de, da = p
            last = dict(k=k, t=t, d=d, u=u, e=e, a=a, de=de, da=da)
            for w in fl.split():
                if w == 'A': last['adv'] = 1
                elif w == 'L': last['lock'] = 1
                elif w.startswith('if:'): last['if'] = w[3:].replace('~', ' ')
                elif w.startswith('en:'): last['en'] = w[3:].replace('~', ' ')
                elif w.startswith('row:'): last['row'] = [x.replace('_', ' ') for x in w[4:].split(';')]
                else: errors.append(f'{f}:{n} flag {w}')
            if last.get('if') == 'false': continue
            pages[-1]['g'][-1]['r'].append(last)
    return pages

D = dict(process=parse('process1.txt', 'process2.txt'), filament=parse('filament.txt'),
         printer=parse('printer.txt'), prefs=parse('prefs.txt'), sets=optsets, ui=[])
for l in rd('ui.txt').splitlines():
    if l.startswith('#') or not l: continue
    if l.startswith('@'): i, e, a = split(l[1:]); D['ui'].append(dict(id=i, e=e, a=a, r=[])); continue
    i, ic, e, a, de, da = split(l)
    D['ui'][-1]['r'].append(dict(k=i, ic=icon(ic), e=e, a=a, de=de, da=da))

def res(kind, name):
    for c in (name, name.replace('/', '-'), name.replace('/', ' ')):
        p = f'{R}profiles/BBL/{kind}/{c}.json'
        if os.path.exists(p): break
    d = json.load(open(p, encoding='utf8'))
    o = res(kind, d['inherits']) if d.get('inherits') else {}
    o.update(d); return o

def keys(sec): return [r['k'] for p in D[sec] for g in p['g'] for r in g['r']]
def val(v):
    if isinstance(v, list):
        v = [str(x) for x in v]
        if not v: return ''
        return v[0] if len(set(v[:2])) == 1 else v[:2]
    return str(v)
def load(kind, sec, pat):
    out, ks = {}, keys(sec)
    for f in sorted(glob.glob(f'{R}profiles/BBL/{kind}/{pat}.json')):
        n = os.path.basename(f)[:-5]
        if 'template' in n or n == 'Bambu Lab P2S': continue
        d = res(kind, n); o = {k: val(d[k]) for k in ks if k in d}
        if sec == 'printer':
            for k in ks:
                if k.endswith('gcode') and k in o and isinstance(o[k], str):
                    L = o[k].split('\n'); o[k] = '\n'.join(L[:12]) + (f'\n; … ({len(L)-12} more lines)' if len(L) > 12 else '')
            o['printable_area'] = '256 x 256'; o['_def'] = d['default_print_profile']
        else: o['_c'] = [x.split(' P2S ')[1][:3] for x in d['compatible_printers'] if ' P2S ' in x]
        if sec == 'process':
            if 'only_one_wall_top' in d: o['top_one_wall_type'] = 'all top' if d['only_one_wall_top'] == '1' else 'not apply'
        out[n] = o
    return out
P = dict(process=load('process', 'process', '*P2S*'), machine=load('machine', 'printer', '*P2S*'), filament=load('filament', 'filament', '*P2S*'))
F = P['filament']; base = F['Generic PLA @BBL P2S']
for n in F:
    if F[n] is not base: F[n] = {k: v for k, v in F[n].items() if base.get(k) != v}
D['presets'] = P; D['fbase'] = 'Generic PLA @BBL P2S'
allk = keys('process') + keys('filament') + keys('printer') + keys('prefs') + [r['k'] for g in D['ui'] for r in g['r']]
dup = {k for k in allk if allk.count(k) > 1}
if dup: errors.append(f'duplicates {dup}')
# option values used by presets must exist in the lists
for sec, ps in (('process', P['process']), ('filament', F), ('printer', P['machine'])):
    for p in D[sec]:
        for g in p['g']:
            for r in g['r']:
                if r['t'] in 'sp':
                    ok = {o[0] for o in (r.get('o') or optsets[r['set']])}
                    for n, o in ps.items():
                        for v in ([o[r['k']]] if isinstance(o.get(r['k']), str) else o.get(r['k'], [])):
                            if v not in ok: errors.append(f'{r["k"]}={v!r} not listed')
                    if r['d'] not in ok: errors.append(f'{r["k"]} default {r["d"]!r}')

def img(path, w, q=78):
    m = Image.open(path).convert('RGBA'); 
    if m.width > w: m = m.resize((w, round(m.height * w / m.width)), Image.LANCZOS)
    b = io.BytesIO(); m.save(b, 'WEBP', quality=q); return 'data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode()
al = {'prime_tower_rib_wall':'prime_tower_rib_wall'}
pics = {}
for f in glob.glob(R + 'tooltip/images/*.png'):
    n = os.path.basename(f)[:-4]
    if n.endswith('_dark'): continue
    if n in allk: pics[n] = [img(f, 560), img(f[:-4] + '_dark.png', 560), *Image.open(f).size]
    else: errors.append('unused image ' + n)
D['pics'] = pics
D['printerPic'] = img(R + 'profiles/BBL/Bambu Lab P2S_cover.png', 160)
D['icons'] = icons
html = rd('template.html').replace('/*DATA*/', 'const D=' + json.dumps(D, ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/') + ';')
html = html.replace('/*APP*/', rd('app.js') + rd('draw.js')).replace('/*CSS*/', rd('style.css'))
open(os.path.join(here, '..', 'index.html'), 'w', encoding='utf8').write(html)
print('entries', len(allk), {s: len(keys(s)) for s in ('process', 'filament', 'printer', 'prefs')}, 'pics', len(pics), 'KB', len(html.encode()) // 1024)
print('\n'.join(sorted(set(errors))) or 'no errors')
