"""Check the reviewed scientific editions, independently of the refresh clock."""
from datetime import date
from hashlib import sha256
import json


# These cover every source URL, original checksum, sample, clock and source label.
# A new retrieval of the same historical release must reproduce the reviewed data.
# Change a pin only after reviewing an intentional source or processing revision.
PINS = {
    "GW170814": "c60323d596c8ceb70ba9f79164bf0089e1c9e3a3036f0dc0b91b3370c715e697",
    "edition": "525b158cb2cc4c0c2aaeb034a7cdd9197ec9fc6fd7190b2e4a644275a92eda24",
    "figure-one": "ce2de8f76fed187d525c17f3fabeca47cb5a16dab6b00c1fc305e009f626d0bf",
}


def verify(name, document):
    payload = dict(document)
    if name == "edition":
        retrieved = payload.pop("retrieved", "")
        if not retrieved or date.fromisoformat(retrieved).isoformat() != retrieved:
            raise ValueError("Expected a retrieval date for GW150914")
    canonical = json.dumps(payload, ensure_ascii=False, separators=(",", ":"),
                           sort_keys=True, allow_nan=False).encode()
    if sha256(canonical).hexdigest() != PINS[name]:
        raise ValueError(f"Review the source checksums and samples before replacing {name}")


def verify_files(directory):
    for name in PINS:
        verify(name, json.loads((directory / (name + ".json")).read_bytes()))
