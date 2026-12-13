"""Extract Kepler Q1 long-cadence observations from reviewed MAST files."""
import argparse
from hashlib import sha256
import json
from math import isfinite
from pathlib import Path
from statistics import median
import struct
from urllib.request import urlopen

ROOT = Path(__file__).resolve().parents[1]
# Host, KIC, PS table default orbital period in days (2026-12-13), FITS checksum.
STARS = [
    ('TrES-2', 11446443, 2.4706300, '10bfca91bdd928deda2e638de7a27cdc940b879452408a96b5be6146944639e9'),
    ('Kepler-6', 10874614, 3.2346996, '9fa1cfd9ec06c1640dd622cbcc68808219d6d7af8630798d2402e97509d1d615'),
    ('Kepler-7', 5780885, 4.8854892, '884874deb4f64de1ec885187ee81a786ef071ffcf958f9925055f6f7ce26a6ab'),
]


def extract(raw, kic, digest):
    if sha256(raw).hexdigest() != digest:
        raise ValueError('Check FITS digest')
    # This importer supports only the documented final Q1 LLC binary table layout.
    start, header = 0, {}
    for _ in range(2):
        for offset in range(start, len(raw), 80):
            card = raw[offset:offset+80].decode('ascii')
            key = card[:8].strip()
            if key == 'END':
                start = (offset // 2880 + 1) * 2880
                break
            header[key] = card[10:].split('/')[0].strip().strip("'").strip()
        else:
            raise ValueError('Incomplete header')
    required = dict(KEPLERID=str(kic), QUARTER='1', XTENSION='BINTABLE', NAXIS1='100', BJDREFI='2454833')
    for i, part in enumerate('DEJEEEEEEJ', 1):
        required[f'TFORM{i}'] = part
    required.update(TTYPE1='TIME', TTYPE8='PDCSAP_FLUX', TTYPE10='SAP_QUALITY')
    if any(header.get(k) != v for k,v in required.items()):
        raise ValueError('Unexpected table')
    rows = [struct.unpack_from('>d24xf4xi',raw,start+100*i) for i in range(int(header['NAXIS2']))]
    pts = [(t,f) for t,f,flag in rows if flag == 0 and isfinite(t) and isfinite(f) and f > 0]
    if len(pts)<500 or any(b[0]<=a[0] for a,b in zip(pts,pts[1:])):
        raise ValueError('Insufficient or unordered samples')
    baseline=median(f for _,f in pts)
    return [[round(t,6),round(100*f/baseline,5)] for t,f in pts]


def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--folder',type=Path,help='Read KIC files saved locally as 9-digit IDs plus .fits')
    folder=parser.parse_args().folder
    results=[]
    for star,kic,period,digest in STARS:
        code=f'{kic:09d}'
        source=f'https://archive.stsci.edu/missions/kepler/lightcurves/{code[:4]}/{code}/kplr{code}-2009166043257_llc.fits'
        raw=(folder/f'{code}.fits').read_bytes() if folder else urlopen(source,timeout=60).read()
        points=extract(raw,kic,digest)
        results.append(dict(star=star,kic=kic,period=period,source=source,points=points))
        print(star,len(points))
    dest=ROOT/'web/kepler.json'
    temporary=dest.with_suffix('.tmp')
    temporary.write_text(json.dumps(results,separators=(',',':'))+'\n')
    temporary.replace(dest)


if __name__=='__main__':
    main()
