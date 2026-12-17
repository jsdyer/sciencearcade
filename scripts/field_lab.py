"""Reproduce the reviewed exercises. If sources change, review before replacing the pins."""
from pathlib import Path
import csv, hashlib, json, sys, re
from statistics import median
from datetime import date
from collections import defaultdict

PINS = {
  'rocks':'e43af0e5bb5bf04fcfce6118d6ca09541ae2d0d6d5b7bbfab1534e77f7e64029',
  'sealdata':'decec8d65eb705a5cf512ccab3e63e199c3709346b77b29e960ef18305a18f50',
  'plos':'0090f5e407f0270e5f3f558614563f7c2ead7517565dd71da891e6b30ce2cf09'
}

def verify(ok):
    if not ok:
        raise ValueError('Field study differs from reviewed edition')

def samples(path):
    pool = {}
    with path.open(encoding='latin1', newline='') as f:
        reader = csv.DictReader(f, strict=True)
        for i,r in enumerate(reader,1):
            verify(None not in r and None not in r.values())
            if r['NUMR_RAPR']!='GM 65659' or r['CODE_ECHN']!='C' or r['CODE_ROCH'] not in {'I1B','I1G'}:
                continue
            sid = r['NUMR_ECHN']
            pair = [float(r[key] or '0') for key in ('SIO2','MGO')]
            if 30<pair[0]<90 and 0<pair[1]<30 and sid:
                verify(sid.isdigit() and sid not in pool)
                pool[sid] = [r['CODE_ROCH'], round(float(r['Coord_X']),1), round(float(r['Coord_Y']),1),*pair]
    verify(i == 228806 and len(pool)==11799)
    # Deterministic selection independent of upstream file order.
    med = [median(a) for a in list(zip(*pool.values()))[3:]]
    rows=[]
    for code in ('I1B','I1G'):
        keys = sorted((k for k in pool if pool[k][0]==code), key=lambda k:hashlib.sha256(k.encode()).digest())
        for key in keys[:24]:
            rock,x,y,*pair = pool[key]
            verify(-80<x<-55 and 45<y<65)
            rows.append([key,rock,x,y,*[round(v/m,4) for v,m in zip(pair,med)]])
    return rows

def tracks(path):
    groups = defaultdict(dict)
    with path.open() as f:
        for i,r in enumerate(csv.DictReader(f),1):
            if r['lc'] not in {'1','2','3'}:
                continue
            x,y = float(r['lon']),float(r['lat'])
            verify(60<x<130 and -75<y<-45)
            # Drop coastal endpoints around the tagging site and bin positions.
            if x < 76:
                continue
            day = date.fromisoformat(r['date'][:10]).isoformat()
            rank = (-int(r['lc']),r['date'],round(x),round(y))
            tag = r['id'].split('-')[1]
            groups[tag][day] = min(groups[tag].get(day,rank),rank)
    verify(i==17162 and len(groups)==4 and all(len(v)>3 for v in groups.values()))
    return {k:[[d,*v[d][2:]] for d in sorted(v)] for k,v in sorted(groups.items())}

def study(path):
    article = ' '.join(re.sub('<[^>]*>','',path.read_text()).split())
    verify(all(t in article for t in ['OSD-804','(n = 10/group)','GC, −27%) (Fig 2A)','FL, −55%) (Fig 3A)']))
    return {'hip':27,'knee':55,'days':37,'assigned':10,'id':'OSD-804'}

if __name__ == '__main__':
    root = Path(sys.argv[1])
    for file,pin in PINS.items():
        verify(hashlib.sha256((root/file).read_bytes()).hexdigest()==pin)
    data = dict(flight=study(root/'plos'),seals=tracks(root/'sealdata'),rocks=samples(root/'rocks'))
    output = Path(__file__).resolve().parents[1]/'web/field-lab/studies.json'
    output.write_text(json.dumps(data,separators=(',',':'))+'\n')
