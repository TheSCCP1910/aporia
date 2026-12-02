"""Converte tokens do lxx-morph (Gn 1) para [texto, lema, pos, código de 8 posições] e lista ambiguidades.
Fonte: genesis.json do projeto lxx-morph (OpenScriptorium, CC BY 4.0, commit c91f6b1e8fb3ba37df701e6ae31f675ace71a2b2),
https://raw.githubusercontent.com/OpenScriptorium/lxx-morph/<commit>/db/seeds/lxx_morph/genesis.json
Uso: python3 -I ferramentas/lxx_converter.py genesis.json lxx_gn1.json  (depois: ferramentas/lxx_revisao.py)"""
import json, sys, re
src, out = sys.argv[1], sys.argv[2]
d = json.load(open(src, encoding='utf-8'))
TEMPO = {'pres': 'P', 'imperf': 'I', 'fut': 'F', 'aor': 'A', 'perf': 'X', 'plup': 'Y', 'plupf': 'Y'}
MODO = {'ind': 'I', 'subj': 'S', 'opt': 'O', 'imperat': 'D', 'inf': 'N', 'ptc': 'P'}
VOZ = {'act': 'A', 'mid': 'M', 'pass': 'P', 'mid/pass': 'E'}
CASO = {'nom': 'N', 'gen': 'G', 'dat': 'D', 'acc': 'A', 'voc': 'V'}
GEN = {'masc': 'M', 'fem': 'F', 'neut': 'N'}
NUM = {'sg': 'S', 'pl': 'P'}
PRON = {'ἐγώ': 'RP', 'σύ': 'RP', 'αὐτός': 'RP', 'ἑαυτοῦ': 'RP', 'οὗτος': 'RD', 'ἐκεῖνος': 'RD', 'ὅς': 'RR', 'ὅστις': 'RR', 'ὅσος': 'RR', 'τις': 'RI', 'τίς': 'RI', 'οὐδείς': 'A', 'ἡμέτερος': 'A'}
CONJ = {'δέ', 'γάρ', 'οὖν', 'καί', 'ὅτι', 'ὥστε', 'ἀλλά', 'ὡς', 'ἐάν'}
ADV = {'οὐ', 'μή', 'οὕτως', 'οὕτω(ς)', 'ἐκεῖ', 'λίαν', 'πρωί', 'ἐπάνω', 'ὑποκάτω'}

def pos_de(w):
    p, l = w['pos'], w['lemma']
    if l in PRON and p in ('pronoun', 'adjective'): return PRON[l]
    if l in CONJ: return 'C'
    if l in ADV and p not in ('preposition',): return 'D'
    return {'noun': 'N', 'proper noun': 'N', 'verb': 'V', 'participle': 'V', 'article': 'RA', 'adjective': 'A', 'pronoun': 'RP',
            'preposition': 'P', 'conjunction': 'C', 'particle': 'X', 'adverb': 'D', 'interjection': 'X', 'numeral': 'A'}.get(p, 'X')

def codigo(parsing):
    c = ['-'] * 8
    amb = []
    for x in parsing.split():
        m = re.match(r'([123])(st|nd|rd)$', x)
        if m: c[0] = m.group(1); continue
        if x in TEMPO: c[1] = TEMPO[x]; continue
        if x in MODO: c[3] = MODO[x]; continue
        if x in VOZ: c[2] = VOZ[x]; continue
        if x in NUM: c[5] = NUM[x]; continue
        if x in ('comp', 'superl'): c[7] = 'C' if x == 'comp' else 'S'; continue
        partes = x.split('/')
        if all(p in CASO for p in partes):
            c[4] = CASO[partes[0]] if len(partes) == 1 else '?'
            if len(partes) > 1: amb.append('caso:' + x)
            continue
        if all(p in GEN for p in partes):
            c[6] = GEN[partes[0]] if len(partes) == 1 else '?'
            if len(partes) > 1: amb.append('gen:' + x)
            continue
        amb.append('??' + x)
    if c[3] == 'P' and c[0] != '-': c[0] = '-'
    return ''.join(c), amb

res = {}
for v in d:
    m = re.match(r'Gen 1:(\d+)$', v['ref'])
    if not m: continue
    n = int(m.group(1))
    toks = []
    for k, w in enumerate(v['words']):
        cod, amb = codigo(w['parsing'] or '')
        toks.append([w['surface'], w['lemma'], pos_de(w), cod])
        if amb or '?' in cod:
            print(f"1:{n}#{k} {w['surface']} [{w['lemma']}] {w['pos']} «{w['parsing']}» → {cod} {amb}")
    res[n] = toks
json.dump(res, open(out, 'w', encoding='utf-8'), ensure_ascii=False)
print('versos', len(res))
