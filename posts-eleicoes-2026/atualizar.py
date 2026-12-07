"""Baixa resultados e fotos do TSE (eleições 2026) para os 7 municípios do Grande ABC
e gera dados-abc-2026.json + data.js usados pelos templates de post.

Uso: python3 atualizar.py
"""
import hashlib
import json
import os
import urllib.request
from collections import Counter

BASE = 'https://resultados.tse.jus.br/oficial/ele2026'
AQUI = os.path.dirname(os.path.abspath(__file__))
FOTOS = os.path.join(AQUI, 'fotos')

MUN = {
    '70572': 'Santo André', '70750': 'São Bernardo do Campo', '70777': 'São Caetano do Sul',
    '63770': 'Diadema', '66893': 'Mauá', '69671': 'Ribeirão Pires', '69833': 'Rio Grande da Serra',
}
CARGOS = {'1': 'Presidente', '3': 'Governador', '5': 'Senador', '6': 'Deputado Federal', '7': 'Deputado Estadual'}
LIMITE = {'1': 5, '3': 5, '5': 5, '6': 10, '7': 10}


def eleicao(c):
    return '6257' if c == '1' else '6259'


def get_json(url):
    with urllib.request.urlopen(url, timeout=60) as r:
        return json.load(r)


def candidatos(d):
    for a in d['carg'][0]['agr']:
        for p in a['par']:
            for k in p['cand']:
                yield p, k


# status de eleito: os arquivos municipais não marcam deputados, então vem do arquivo estadual/nacional
status = {}
for uf, c in [('br', '1'), ('sp', '3'), ('sp', '5'), ('sp', '6'), ('sp', '7')]:
    d = get_json(f'{BASE}/{eleicao(c)}/dados/{uf}/{uf}-c000{c}-e00{eleicao(c)}-u.json')
    print(f'{CARGOS[c]:18} {uf}: totalizado={d["tf"]}  atualizado {d["dg"]} {d["hg"]}')
    for _, k in candidatos(d):
        status[k['sqcand']] = (k['e'] == 's', k['st'])

out = {'cargos': CARGOS, 'segundoTurno': ['22', '13'], 'municipios': []}
for cd, nome in MUN.items():
    mu = {'cd': cd, 'nome': nome, 'cargos': {}}
    for c in CARGOS:
        d = get_json(f'{BASE}/{eleicao(c)}/dados/sp/sp{cd}-c000{c}-e00{eleicao(c)}-u.json')
        if c == '1':
            mu['eleitorado'], mu['comparecimento'] = int(d['e']['te']), int(d['e']['c'])
        cands = []
        for p, k in candidatos(d):
            el, st = status.get(k['sqcand'], (k['e'] == 's', k['st']))
            cands.append({'n': k['n'], 'sq': k['sqcand'], 'nome': k['nmu'], 'partido': p['sg'],
                          'votos': int(k['vap']), 'pct': k['pvap'], 'eleito': el, 'st': st})
        cands.sort(key=lambda x: -x['votos'])
        mu['cargos'][c] = {'top': cands[:LIMITE[c]], 'hg': d['dg'] + ' ' + d['hg'], 'pst': d['s']['pst']}
    out['municipios'].append(mu)

# fotos (sempre baixa de novo para pegar atualizações)
os.makedirs(FOTOS, exist_ok=True)
alteradas = novas = falhas = 0
vistos = set()
for mu in out['municipios']:
    for c, x in mu['cargos'].items():
        for k in x['top']:
            f = os.path.join(FOTOS, k['sq'] + '.jpeg')
            if k['sq'] not in vistos:
                vistos.add(k['sq'])
                uf = 'br' if c == '1' else 'sp'
                antes = hashlib.md5(open(f, 'rb').read()).hexdigest() if os.path.exists(f) else None
                try:
                    with urllib.request.urlopen(f'{BASE}/{eleicao(c)}/fotos/{uf}/{k["sq"]}.jpeg', timeout=60) as r:
                        img = r.read()
                    open(f, 'wb').write(img)
                    if antes is None:
                        novas += 1
                    elif hashlib.md5(img).hexdigest() != antes:
                        alteradas += 1
                except Exception as e:
                    falhas += 1
                    print('  sem foto:', k['nome'], e)
            k['foto'] = os.path.exists(f)

print(f'\nfotos: {len(vistos)} usadas | {alteradas} alteradas | {novas} novas | {falhas} falhas')
print('eleitos marcados:', Counter(CARGOS[c] for mu in out['municipios'] for c, x in mu['cargos'].items()
                                   for k in x['top'] if k['eleito']))
print('situações:', Counter(k['st'] or '(vazio)' for mu in out['municipios'] for x in mu['cargos'].values() for k in x['top']))

json.dump(out, open(os.path.join(AQUI, 'dados-abc-2026.json'), 'w'), ensure_ascii=False, indent=1)
open(os.path.join(AQUI, 'data.js'), 'w').write('const DATA=' + json.dumps(out, ensure_ascii=False) + ';')
