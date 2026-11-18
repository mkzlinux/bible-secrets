#!/usr/bin/env python3
"""Download public-domain Bible reference data and write compact JSON to data/.

Sources (all public domain or openly licensed):
  - KJV text ............ github.com/thiagobodruk/bible (public domain text)
  - Strong's H/G ........ github.com/openscriptures/strongs (CC-BY-SA)
  - Easton's dictionary . github.com/neuu-org/bible-dictionary-dataset (public domain text)
  - Cross references .... github.com/scrollmapper/bible_databases (OpenBible.info, CC-BY)

Usage: python3 scripts/build-data.py [cache_dir]
"""
import json
import os
import sys
import urllib.request

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "data")
CACHE = sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, ".data-cache")
RAW = "https://raw.githubusercontent.com"
MAX_XREFS_PER_VERSE = 12

BOOKS = [
    "Genesis", "Exodus", "Leviticus", "Numbers", "Deuteronomy", "Joshua", "Judges", "Ruth",
    "1 Samuel", "2 Samuel", "1 Kings", "2 Kings", "1 Chronicles", "2 Chronicles", "Ezra",
    "Nehemiah", "Esther", "Job", "Psalms", "Proverbs", "Ecclesiastes", "Song of Solomon",
    "Isaiah", "Jeremiah", "Lamentations", "Ezekiel", "Daniel", "Hosea", "Joel", "Amos",
    "Obadiah", "Jonah", "Micah", "Nahum", "Habakkuk", "Zephaniah", "Haggai", "Zechariah",
    "Malachi", "Matthew", "Mark", "Luke", "John", "Acts", "Romans", "1 Corinthians",
    "2 Corinthians", "Galatians", "Ephesians", "Philippians", "Colossians", "1 Thessalonians",
    "2 Thessalonians", "1 Timothy", "2 Timothy", "Titus", "Philemon", "Hebrews", "James",
    "1 Peter", "2 Peter", "1 John", "2 John", "3 John", "Jude", "Revelation",
]
BOOK_INDEX = {name: i for i, name in enumerate(BOOKS)}


def fetch(url: str, name: str) -> str:
    os.makedirs(CACHE, exist_ok=True)
    path = os.path.join(CACHE, name)
    if not os.path.exists(path):
        print(f"downloading {url}")
        with urllib.request.urlopen(url) as resp, open(path, "wb") as fh:
            fh.write(resp.read())
    with open(path, encoding="utf-8-sig") as fh:
        return fh.read()


def write(name: str, obj) -> None:
    path = os.path.join(OUT, name)
    with open(path, "w", encoding="utf-8") as fh:
        json.dump(obj, fh, ensure_ascii=False, separators=(",", ":"))
    print(f"wrote {name}: {os.path.getsize(path) / 1e6:.2f} MB")


def build_kjv() -> None:
    src = json.loads(fetch(f"{RAW}/thiagobodruk/bible/master/json/en_kjv.json", "kjv.json"))
    if len(src) != len(BOOKS):
        raise SystemExit(f"expected 66 books, got {len(src)}")
    write("kjv.json", [{"name": BOOKS[i], "chapters": b["chapters"]} for i, b in enumerate(src)])


def parse_strongs_js(text: str) -> dict:
    start = text.index("{", text.index("= {"))
    end = text.rindex("};")
    return json.loads(text[start : end + 1])


def build_strongs() -> None:
    out = {}
    files = (("hebrew", "strongs-hebrew-dictionary.js"), ("greek", "strongs-greek-dictionary.js"))
    for lang, fname in files:
        data = parse_strongs_js(fetch(f"{RAW}/openscriptures/strongs/master/{lang}/{fname}", fname))
        for key, e in data.items():
            out[key] = {
                "lemma": e.get("lemma", ""),
                "xlit": e.get("xlit") or e.get("translit", ""),
                "pron": e.get("pron", ""),
                "deriv": e.get("derivation", ""),
                "def": e.get("strongs_def", ""),
                "kjv": e.get("kjv_def", ""),
            }
    write("strongs.json", out)


def build_easton() -> None:
    out = {}
    for letter in "abcdefghijklmnopqrstuvwxyz":
        url = f"{RAW}/neuu-org/bible-dictionary-dataset/main/data/02_sources/easton/{letter}.json"
        try:
            entries = json.loads(fetch(url, f"easton-{letter}.json"))
        except Exception as exc:  # some letters (e.g. x) have no file
            print(f"skip easton {letter}: {exc}")
            continue
        for term, e in entries.items():
            text = "\n\n".join(d["text"] for d in e.get("definitions", []))
            out[term.upper()] = {"name": e.get("name", term.title()), "text": text}
    write("easton.json", out)


def build_xrefs() -> None:
    refs: dict = {}
    for i in range(7):
        url = f"{RAW}/scrollmapper/bible_databases/master/sources/extras/cross_references_{i}.json"
        for r in json.loads(fetch(url, f"xref{i}.json"))["cross_references"]:
            f = r["from_verse"]
            key = f"{BOOK_INDEX[f['book']]}.{f['chapter']}.{f['verse']}"
            votes = r.get("votes", 0)
            for t in r["to_verse"]:
                ref = [BOOK_INDEX[t["book"]], t["chapter"], t["verse_start"], t["verse_end"]]
                refs.setdefault(key, []).append((votes, ref))
    out = {}
    for key, items in refs.items():
        items.sort(key=lambda x: -x[0])
        out[key] = [ref for votes, ref in items if votes >= 0][:MAX_XREFS_PER_VERSE]
    write("xrefs.json", out)


if __name__ == "__main__":
    os.makedirs(OUT, exist_ok=True)
    build_kjv()
    build_strongs()
    build_easton()
    build_xrefs()
