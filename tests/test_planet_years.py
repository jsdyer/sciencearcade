import json
from datetime import datetime, timedelta, timezone
from pathlib import Path
import sys
from tempfile import TemporaryDirectory
import unittest
from urllib.error import HTTPError

sys.path.insert(0, str(Path(__file__).resolve().parents[1]/'scripts'))
import planet_years as p

NOW = datetime(2026,12,19,8,41,tzinfo=timezone.utc)
REF = p.ROOT/'web/planet-years'


class PlanetTests(unittest.TestCase):
    def setUp(self):
        self.years,self.edition = p.reference(REF)
        self.rows = [dict(englishName=n, isPlanet=True, sideralOrbit=y*365.25) for n,y in self.years.items()]

    def collect(self, prev=None, key='test', get=None):
        return p.collect(self.years,self.edition,prev,NOW+timedelta(days=int(prev is not None)),
                         key,get or (lambda _: {'bodies':self.rows}))

    def test_order_filter_coverage_and_extra_reference(self):
        self.years['Testplanet']=2
        self.rows.append(dict(englishName='Testplanet',isPlanet=True,sideralOrbit=2*365.25))
        self.rows.append(dict(englishName='Moon',isPlanet=False))
        self.rows.reverse()
        result=self.collect()
        self.assertEqual(result['status'],'ok')
        self.assertEqual(set(result['matches']),set(self.years))
        self.assertTrue(all(result['matches'].values()))
        self.assertNotIn('sideralOrbit',json.dumps(result))
        self.assertEqual(self.collect(get=lambda _: {'bodies':self.rows[2:]})['status'],'invalid')
        self.rows.append(self.rows[-1].copy())
        self.assertEqual(self.collect()['status'],'invalid')

    def test_tolerance_bad_units_and_non_numbers(self):
        self.rows[0]['sideralOrbit']*=1.002
        result=self.collect()
        self.assertEqual(result['status'],'ok')
        self.assertFalse(result['matches']['Mercury'])
        for bad in [None,True,0,1,'86',float('nan'),float('inf')]:
            self.rows[0]['sideralOrbit']=bad
            self.assertEqual(self.collect()['status'],'invalid')

    def test_errors_keep_comparison_but_fail_check(self):
        first=self.collect()
        for code, state in [(401,'rejected'),(403,'rejected'),(429,'quota'),(502,'upstream'),(400,'invalid')]:
            def fail(_):
                raise HTTPError('mock',code,'sensitive',{},None)
            result=self.collect(first,get=fail)
            self.assertEqual(result['status'],state)
            self.assertNotIn('sensitive',json.dumps(result))
            self.assertEqual(result['matches'],first['matches'])
            self.assertEqual(result['lastSuccessAt'],first['checkedAt'])
            self.assertNotEqual(result['checkedAt'],first['checkedAt'])
        self.assertEqual(self.collect(key='')['status'],'missing')
        self.assertIsNone(self.collect(key='')['matches'])

    def test_health_contains_only_fixed_fields(self):
        with TemporaryDirectory() as tmp:
            stage=Path(tmp)
            folder=stage/'planet-years'
            folder.mkdir()
            (folder/'periods.json').write_bytes((REF/'periods.json').read_bytes())
            p.health(stage)
            read=lambda:json.loads((stage/'api-health.json').read_text())[0]
            self.assertEqual(read()['status'],'pending')
            good=self.collect()
            (folder/'check.json').write_text(json.dumps(good))
            p.health(stage)
            self.assertEqual(read(),dict(key=p.KEY,status='ok',checkedAt=good['checkedAt'],lastSuccessAt=good['checkedAt']))
            for bad in [dict(good,private='unsafe'),dict(good,edition='wrong'),dict(good,matches={}),
                        dict(good,status='rejected'),dict(good,lastSuccessAt=None)]:
                with self.assertRaises(ValueError):
                    p.validate(bad,self.years,self.edition)
