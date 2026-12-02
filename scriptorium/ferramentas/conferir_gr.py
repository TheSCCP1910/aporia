"""Confere as narrativas gregas escritas para o curso (ferramentas/originais_gr.txt) com as formas atestadas
no Novo Testamento (MorphGNT/SBLGNT) e no Gênesis da Septuaginta (lxx-morph), e gera
ferramentas/fontes/originais_gr.json no mesmo formato dos outros trechos: [texto, lema, pos, código, atestação].
Gera também ferramentas/fontes/formas_gr.json: para cada lema do léxico (js/dados/lexico_gr.js), a forma mais
frequente de cada análise no NT (forma normalizada do MorphGNT) ou, se faltar no NT, no Gênesis grego.

Cada palavra recebe a referência de um lugar onde a mesma forma, com o mesmo lema e a mesma análise,
ocorre na Bíblia grega. Formas que não ocorrem ali precisam ser marcadas com "!" no arquivo de anotação
(análise conferida à mão); o programa recusa formas não marcadas e mostra as análises atestadas da palavra.

Uso: python3 -I ferramentas/conferir_gr.py <pasta com os *-morphgnt.txt> <genesis.json do lxx-morph>
"""
import json, os, re, sys, unicodedata
from collections import defaultdict, Counter

AQUI = os.path.dirname(os.path.abspath(__file__))
ENTRADA = os.path.join(AQUI, 'originais_gr.txt')
SAIDA = os.path.join(AQUI, 'fontes', 'originais_gr.json')

LIVROS = ['Mt', 'Mc', 'Lc', 'Jo', 'At', 'Rm', '1Cor', '2Cor', 'Gl', 'Ef', 'Fl', 'Cl', '1Ts', '2Ts', '1Tm', '2Tm',
          'Tt', 'Fm', 'Hb', 'Tg', '1Pd', '2Pd', '1Jo', '2Jo', '3Jo', 'Jd', 'Ap']

def norm(w):
    """Forma de comparação: sem pontuação, minúscula, grave → agudo, sem o acento extra de ênclise."""
    w = unicodedata.normalize('NFD', w)
    w = re.sub(r'[.,;·:!?“”«»()\[\]⸀⸁⸂⸃⸄⸅]', '', w).replace('·', '').replace(';', '')
    w = w.replace('̀', '́')
    for ap in ('᾿', '’', 'ʼ', "'"):
        w = w.replace(ap, '’')
    if w.count('́') + w.count('͂') > 1:  # ἄνθρωπός τις: tira o segundo acento
        i = max(w.rfind('́'), w.rfind('͂'))
        w = w[:i] + w[i + 1:]
    w = unicodedata.normalize('NFC', w).lower()
    return w[:-1] + 'ς' if w.endswith('σ') else w

# ---------- inventário ----------
inv = defaultdict(dict)    # forma → {(lema, código): (pos, ref)}
formas_nt = defaultdict(lambda: defaultdict(Counter))   # lema → código → forma normalizada → ocorrências
formas_lxx = defaultdict(lambda: defaultdict(Counter))
pos_lema = defaultdict(lambda: defaultdict(int))

def junta(forma, lema, pos, cod, ref):
    k = (lema, cod)
    if k not in inv[forma]: inv[forma][k] = (pos, ref)
    pos_lema[lema][pos] += 1

pasta = sys.argv[1]
for nome in sorted(os.listdir(pasta)):
    if not nome.endswith('-morphgnt.txt'): continue
    for l in open(os.path.join(pasta, nome), encoding='utf-8'):
        bcv, pos, cod, texto, palavra, normal, lema = l.split()
        livro = LIVROS[int(bcv[:2]) - 1]
        ref = f'{livro} {int(bcv[2:4])},{int(bcv[4:])}'
        formas_nt[lema][cod][unicodedata.normalize('NFC', normal)] += 1
        for forma in {norm(palavra), norm(normal)}:  # a forma do texto e a normalizada (acento de ênclise)
            junta(forma, lema, pos.rstrip('-'), cod, ref)

TEMPO = {'pres': 'P', 'imperf': 'I', 'fut': 'F', 'aor': 'A', 'perf': 'X', 'plup': 'Y', 'plupf': 'Y'}
MODO = {'ind': 'I', 'subj': 'S', 'opt': 'O', 'imperat': 'D', 'inf': 'N', 'ptc': 'P'}
VOZ = {'act': 'A', 'mid': 'M', 'pass': 'P', 'mid/pass': 'E'}
CASO = {'nom': 'N', 'gen': 'G', 'dat': 'D', 'acc': 'A', 'voc': 'V'}
GEN = {'masc': 'M', 'fem': 'F', 'neut': 'N'}
NUM = {'sg': 'S', 'pl': 'P'}
POS = {'noun': 'N', 'proper noun': 'N', 'verb': 'V', 'participle': 'V', 'article': 'RA', 'adjective': 'A',
       'pronoun': 'RP', 'preposition': 'P', 'conjunction': 'C', 'particle': 'X', 'adverb': 'D', 'numeral': 'A'}

def cod_lxx(parsing):
    c = ['-'] * 8
    for x in parsing.split():
        m = re.match(r'([123])(st|nd|rd)$', x)
        if m: c[0] = m.group(1)
        elif x in TEMPO: c[1] = TEMPO[x]
        elif x in VOZ: c[2] = VOZ[x]
        elif x in MODO: c[3] = MODO[x]
        elif x in NUM: c[5] = NUM[x]
        elif x in CASO: c[4] = CASO[x]
        elif x in GEN: c[6] = GEN[x]
        elif x in ('comp', 'superl'): c[7] = x[0].upper()
        else: return None  # ambíguo: não entra no inventário
    if c[3] == 'P': c[0] = '-'
    return ''.join(c)

for v in json.load(open(sys.argv[2], encoding='utf-8')):
    m = re.match(r'Gen (\d+):(\d+)$', v['ref'])
    for w in v['words']:
        cod = cod_lxx(w['parsing'] or '')
        if cod is None or w['pos'] not in POS: continue
        junta(norm(w['surface']), w['lemma'], POS[w['pos']], cod, f'Gn {m.group(1)},{m.group(2)} LXX')
        formas_lxx[w['lemma']][cod][norm(w['surface'])] += 1

# ---------- anotação ----------
AB = {
    'pr': (1, 'P'), 'impf': (1, 'I'), 'fut': (1, 'F'), 'aor': (1, 'A'), 'pf': (1, 'X'), 'plpf': (1, 'Y'),
    'act': (2, 'A'), 'mid': (2, 'M'), 'pass': (2, 'P'), 'mp': (2, 'E'),
    'ind': (3, 'I'), 'subj': (3, 'S'), 'opt': (3, 'O'), 'imp': (3, 'D'), 'inf': (3, 'N'), 'ptc': (3, 'P'),
    'nom': (4, 'N'), 'gen': (4, 'G'), 'dat': (4, 'D'), 'acc': (4, 'A'), 'voc': (4, 'V'),
    's': (5, 'S'), 'p': (5, 'P'), 'm': (6, 'M'), 'f': (6, 'F'), 'n': (6, 'N'), 'comp': (7, 'C'), 'superl': (7, 'S'),
}

def codigo(ab):
    c = ['-'] * 8
    for x in ab.split('.'):
        m = re.match(r'([123])([sp])$', x)
        if m: c[0], c[5] = m.group(1), m.group(2).upper(); continue
        if x not in AB: raise ValueError('abreviação desconhecida: ' + x)
        i, val = AB[x]; c[i] = val
    return ''.join(c)

def compativel(a, b):
    """Mesma análise; a voz média e a passiva coincidem fora do aoristo e do futuro (E = média ou passiva)."""
    return all(x == y or (i == 2 and 'E' in (x, y)) for i, (x, y) in enumerate(zip(a, b)))

textos, anots = {}, {}
for n, l in enumerate(open(ENTRADA, encoding='utf-8'), 1):
    l = l.strip()
    m = re.match(r'^([=@])(\w+) (\d+): (.*)$', l)
    if not m: continue
    (textos if m.group(1) == '=' else anots)[(m.group(2), int(m.group(3)))] = m.group(4).split()

erros, saida, nao_atestadas = [], {}, []
stats = {'atestadas': 0, 'manuais': 0}
for (tr, v), palavras in textos.items():
    an = anots.get((tr, v))
    if not an: erros.append(f'{tr} {v}: sem anotação'); continue
    if len(an) != len(palavras):
        erros.append(f'{tr} {v}: {len(palavras)} palavras × {len(an)} análises\n  {" ".join(palavras)}\n  {" ".join(an)}'); continue
    toks = []
    for pal, a in zip(palavras, an):
        manual = a.endswith('!')
        a = a.rstrip('!')
        pos_forc = None
        if '#' in a: a, pos_forc = a.split('#')
        lema, _, ab = a.partition(':')
        try: cod = codigo(ab) if ab else '--------'
        except ValueError as e: erros.append(f'{tr} {v}: {pal}: {e}'); continue
        f = norm(pal)
        cand = inv.get(f, {})
        achou = next(((lc, pr) for lc, pr in cand.items() if lc[0] == lema and compativel(lc[1], cod)), None)
        if achou:
            (_, cod_at), (pos, ref) = achou
            if manual: erros.append(f'{tr} {v}: {pal} está atestada ({ref}); tire o "!"')
            toks.append([pal, lema, pos_forc or pos, cod_at if 'E' in cod else cod, ref])
            stats['atestadas'] += 1
        elif manual:
            pos = pos_forc or (max(pos_lema[lema], key=pos_lema[lema].get) if lema in pos_lema else None)
            if not pos: erros.append(f'{tr} {v}: {pal}: lema {lema} não atestado; indique a classe com #'); continue
            toks.append([pal, lema, pos, cod, ''])
            nao_atestadas.append(f'{tr} {v}: {pal} ({lema} {cod})')
            stats['manuais'] += 1
        else:
            vistas = '; '.join(f'{l} {c} [{p}, {r}]' for (l, c), (p, r) in list(cand.items())[:6]) or 'nenhuma'
            erros.append(f'{tr} {v}: {pal} = {lema} {cod} não atestada. Análises atestadas de “{f}”: {vistas}')
    saida.setdefault(tr, []).append({'v': v, 'w': toks})

print(f"{stats['atestadas']} formas atestadas, {stats['manuais']} conferidas à mão")
for x in nao_atestadas: print('  à mão:', x)
if erros:
    print(len(erros), 'problemas:'); print('\n'.join(erros)); sys.exit(1)
json.dump(saida, open(SAIDA, 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
print('gravado', SAIDA)

# inventário de formas por lema (tabelas do verbete e jogos de terminações)
lex = open(os.path.join(AQUI, '..', 'js', 'dados', 'lexico_gr.js'), encoding='utf-8').read()
lemas = re.findall(r"^\s*'([^']+)': \{", lex, re.M)
UNIF = {'οὕτω(ς)': ['οὕτως'], 'πετεινόν': ['πετεινός'], 'πρωΐ': ['πρωί']}  # grafias de lema do lxx-morph
formas = {}
for l in lemas:
    f = {c: n.most_common(1)[0][0] for c, n in formas_nt.get(l, {}).items()}
    for fonte in [l] + UNIF.get(l, []):
        for c, n in formas_lxx.get(fonte, {}).items():
            f.setdefault(c, n.most_common(1)[0][0])
    if f: formas[l] = f
json.dump(formas, open(os.path.join(AQUI, 'fontes', 'formas_gr.json'), 'w', encoding='utf-8'), ensure_ascii=False)
print(f'formas_gr.json: {len(formas)} lemas, {sum(len(x) for x in formas.values())} formas')
