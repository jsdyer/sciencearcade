import unittest
from copy import deepcopy
from datetime import datetime, timedelta, timezone
from scripts.field_tides import window


class TideMatch(unittest.TestCase):
    def setUp(self):
        start = datetime(2026, 12, 12, 9, tzinfo=timezone.utc)
        hours = [(start + timedelta(hours=n)).strftime("%Y-%m-%dT%H:00:00Z") for n in range(72)]
        self.forecast = dict(entity="99999", label="Example", measurement="water-level", units="m",
                             datum="chart datum", kind="forecast", provenance="prospective", series="wlp",
                             captured_at="2026-12-12T08:59:00Z", file="p",
                             items=[dict(target=t, value=1.85) for t in hours])
        self.measured = dict(self.forecast, kind="observation", provenance="observed", series="wlo",
                             captured_at="2026-12-16T00:00:00Z", file="q",
                             items=[dict(target=t, value=1.888, reviewed=True, quality="1") for t in hours])

    def test_reorder_by_time_and_convert_to_integer_millimetres(self):
        self.measured["items"][0]["value"] = 0.014
        self.measured["items"].reverse()
        self.assertEqual(window(self.forecast, self.measured)["mm"][0], [1850, 14])

    def test_station_datum_provenance_and_timing(self):
        for bad in [{"entity": "11111"}, {"units": "ft"}, {"datum": "other"},
                    {"captured_at": "2026-12-12T12:00:00Z"}]:
            with self.assertRaises(ValueError):
                window(self.forecast, dict(self.measured, **bad))
        late = dict(self.forecast, captured_at=self.forecast["items"][0]["target"])
        with self.assertRaises(ValueError):
            window(late, self.measured)

    def test_no_gaps_or_provisional_readings(self):
        for bad in [{"quality":"2"}, {"reviewed":False}, {"value":None},
                    {"target":self.measured["items"][0]["target"]}]:
            data = deepcopy(self.measured)
            data["items"][24].update(bad)
            with self.assertRaises(ValueError):
                window(self.forecast, data)
        self.measured["items"].pop(51)
        with self.assertRaises(ValueError):
            window(self.forecast, self.measured)
