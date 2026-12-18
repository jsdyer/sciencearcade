"""Rebuild the reviewed field lab from complete, prospectively saved Tide Receipt windows."""
import gzip
import hashlib
import json
import math
import sys
from datetime import datetime, timedelta
from pathlib import Path
from urllib.request import urlopen
import re

BASE = "https://coolcode.ca/tidereceipt/"
HERE = Path(__file__).resolve().parent


def require(condition, message):
    if not condition:
        raise ValueError(message)


def read_receipt(root, path, digest, download=False):
    require(re.fullmatch(r"archive/\d{4}-\d{2}/\d{8}T\d{6}Z-[a-f0-9]{20}\.json\.gz", path), "Unexpected archive path")
    source = root / path
    if download and not source.exists():
        source.parent.mkdir(exist_ok=True, parents=True)
        with urlopen(BASE + path, timeout=40) as response:
            raw = response.read(2_000_000)
        require(hashlib.sha256(raw).hexdigest() == digest, "Download differs from reviewed pin")
        source.write_bytes(raw)
    raw = source.read_bytes()
    require(hashlib.sha256(raw).hexdigest() == digest, "Receipt differs from reviewed pin")
    item = json.loads(gzip.decompress(raw))
    require(item["id"] == path.split("-")[-1].split(".")[0], "Receipt identity changed")
    return dict(item, file=path)


def window(forecast, observed):
    for receipt, kind, origin, code in ((forecast, "forecast", "prospective", "wlp"),
                                        (observed, "observation", "observed", "wlo")):
        require((receipt["kind"], receipt["provenance"], receipt["series"]) == (kind, origin, code),
                "Need an advance prediction and later measurements")
        require((receipt["units"], receipt["datum"], receipt["measurement"]) == ("m", "chart datum", "water-level"),
                "Incompatible station reference or units")
        require(receipt["entity"] == forecast["entity"] and receipt["label"] == forecast["label"],
                "Different stations")
        require(len({p["target"] for p in receipt["items"]}) == len(receipt["items"]), "Duplicate time")
    predictions = forecast["items"]
    readings = {p["target"]: p for p in observed["items"]}
    require(len(predictions) == 72, "Need a full three-day prediction")
    start = datetime.fromisoformat(predictions[0]["target"])
    require(datetime.fromisoformat(forecast["captured_at"]) < start and
            datetime.fromisoformat(observed["captured_at"]) >= start + timedelta(hours=71),
            "Receipt timing does not cover this round")

    def mm(value):
        require(type(value) in (float, int) and math.isfinite(value) and
                abs(value * 1000 - round(value * 1000)) < 1e-6, "Expected metre values at millimetre precision")
        return round(value * 1000)

    points = []
    for hour, p in enumerate(predictions):
        t = (start + timedelta(hours=hour)).strftime("%Y-%m-%dT%H:00:00Z")
        require(t == p["target"] and t in readings, "Missing matching UTC hour")
        q = readings[t]
        require(q["quality"] == "1" and q["reviewed"] is True, "Measurement requires review")
        points.append([mm(p["value"]), mm(q["value"])])
    return dict(name=forecast["label"], station=forecast["entity"], start=predictions[0]["target"],
                forecast=forecast["file"], measured=observed["file"],
                before=forecast["captured_at"], after=observed["captured_at"], mm=points)


def import_rounds(root, download):
    pairs = {}
    for path, digest in json.loads((HERE / "tide-sources.json").read_text()).items():
        record = read_receipt(root, path, digest, download)
        pair = pairs.setdefault(record["entity"], {})
        require(record["kind"] not in pair, "Duplicate station receipt")
        pair[record["kind"]] = record
    rounds = [window(pair["forecast"], pair["observation"]) for pair in pairs.values()]
    require(len(rounds) > 0 and len({r["start"] for r in rounds}) == 1, "Use the same window for every station")
    return rounds


if __name__ == "__main__":
    rounds = import_rounds(Path(sys.argv[1]), "--download" in sys.argv[2:])
    output = HERE.parent / "web/field-lab/tides.json"
    output.write_text(json.dumps(rounds, ensure_ascii=False, separators=(",", ":")) + "\n")
    print("Verified", len(rounds), "stations and", sum(len(r["mm"]) for r in rounds), "paired hours")
