"""Fill pronunciation data using the same lookup API as english_learning.

Note: dictionaryapi.dev returns IPA.  english_learning stores that value in
its field named ``kk``; this script preserves that behavior for compatibility.
"""

from __future__ import annotations

import argparse
import json
import time
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
DEFAULT_INPUT = ROOT / "dataset" / "data" / "data.json"
DEFAULT_OUTPUT = ROOT / "dataset" / "data" / "data-with-kk.json"
DEFAULT_REFERENCE = ROOT.parent / "english_learning" / "word.json"


def load_reference(path: Path) -> dict[str, str]:
    records = json.loads(path.read_text(encoding="utf-8"))
    result: dict[str, str] = {}
    for record in records:
        word = str(record.get("word", "")).strip().casefold()
        kk = record.get("kk")
        if word and isinstance(kk, str) and kk.strip():
            result[word] = kk.strip()
    return result


def fetch_phonetic(word: str) -> str | None:
    url = "https://api.dictionaryapi.dev/api/v2/entries/en/" + urllib.parse.quote(word)
    request = urllib.request.Request(url, headers={"User-Agent": "Vocabulary/1.0"})
    try:
        with urllib.request.urlopen(request, timeout=15) as response:
            records = json.load(response)
    except (urllib.error.URLError, urllib.error.HTTPError, TimeoutError, json.JSONDecodeError):
        return None
    for record in records:
        for phonetic in record.get("phonetics", []):
            text = phonetic.get("text", "").strip()
            if text:
                return text
    return None


def main() -> None:
    parser = argparse.ArgumentParser(
        description="Fill the kk field using the same API as english_learning."
    )
    parser.add_argument("--input", type=Path, default=DEFAULT_INPUT)
    parser.add_argument("--output", type=Path, default=DEFAULT_OUTPUT)
    parser.add_argument("--reference", type=Path, default=DEFAULT_REFERENCE)
    parser.add_argument("--delay", type=float, default=0.15)
    args = parser.parse_args()

    source = json.loads(args.input.read_text(encoding="utf-8"))
    reference = load_reference(args.reference) if args.reference.exists() else {}
    matched = 0
    missing: list[str] = []

    for entry in source:
        word = entry.get("word", "").strip()
        kk = reference.get(word.casefold()) or fetch_phonetic(word)
        time.sleep(args.delay)
        entry["kk"] = kk
        if kk:
            matched += 1
        else:
            missing.append(word)

    args.output.parent.mkdir(parents=True, exist_ok=True)
    args.output.write_text(
        json.dumps(source, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
    )
    print(f"完成：{matched}/{len(source)} 筆找到發音")
    print(f"輸出：{args.output}")
    if missing:
        print(f"找不到：{len(missing)} 筆")
        print("、".join(missing))


if __name__ == "__main__":
    main()
