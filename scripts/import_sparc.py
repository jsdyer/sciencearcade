"""Reproduce the fixed 2016 SPARC teaching extract from the credited table."""

import hashlib, json, math, re, sys
from pathlib import Path

SOURCE = (
    "https://zenodo.org/records/16284118/files/MassModels_Lelli2016c.mrt?download=1"
)
DIGEST = "9108994b12cc401b94a1768beca61c53ec354779385c9c9cc571049f3043244c"
OUT = Path(__file__).resolve().parents[1] / "web/sparc.mjs"


def convert(raw):
    if hashlib.sha256(raw).hexdigest() != DIGEST:
        raise ValueError(
            "Check the release and columns before changing the pinned digest"
        )
    groups = {}
    for line in raw.decode("ascii").splitlines()[25:]:
        name, distance, *fields = line.split()
        row = list(map(float, fields[:6]))
        if (
            not re.fullmatch("[A-Za-z0-9-]+", name)
            or len(row) != 6
            or not all(map(math.isfinite, row))
            or row[0] <= 0
            or min(row[1:3]) < 0
        ):
            raise ValueError(line)
        groups.setdefault(name, []).append(row)
    # Names in sorted order define numeric IDs in shared setup links for this edition.
    lines = [
        "// Adapted from Lelli, McGaugh & Schombert (2016), SPARC Table 2.",
        "// https://zenodo.org/records/16284118 · CC BY 4.0 · https://creativecommons.org/licenses/by/4.0/",
        "// Grouped by galaxy. Retained radius (kpc), Vobs, error, Vgas, Vdisk, Vbul (km/s).",
        "export const curves = {",
    ]
    for name, rows in sorted(groups.items()):
        if rows != sorted(rows):
            raise ValueError(name)
        lines.append(
            json.dumps(name) + ":" + json.dumps(rows, separators=(",", ":")) + ","
        )
    return "\n".join(lines + ["};", ""])


if __name__ == "__main__":
    if len(sys.argv) != 2:
        raise SystemExit("Supply a local copy of " + SOURCE)
    OUT.write_text(convert(Path(sys.argv[1]).read_bytes()))
