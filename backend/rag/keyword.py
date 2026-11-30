from __future__ import annotations

import re
from collections import Counter
from pathlib import Path

from backend.config import get_settings

_STOP_WORDS = {
    "a",
    "about",
    "after",
    "an",
    "and",
    "are",
    "as",
    "at",
    "be",
    "can",
    "do",
    "for",
    "from",
    "how",
    "i",
    "if",
    "in",
    "is",
    "it",
    "me",
    "my",
    "of",
    "on",
    "or",
    "the",
    "this",
    "to",
    "what",
    "when",
    "with",
    "you",
}


def _normalize(token: str) -> str:
    if len(token) > 5 and token.endswith("ies"):
        return token[:-3] + "y"
    if len(token) > 5 and token.endswith("ing"):
        return token[:-3]
    if len(token) > 4 and token.endswith("ed"):
        return token[:-2]
    if len(token) > 4 and token.endswith("s"):
        return token[:-1]
    return token


def _terms(text: str) -> list[str]:
    tokens = re.findall(r"[a-z0-9]+", text.lower())
    return [
        normalized
        for token in tokens
        if token not in _STOP_WORDS
        for normalized in [_normalize(token)]
        if len(normalized) > 2
    ]


def _chunks(text: str, chunk_size: int = 700, overlap: int = 80) -> list[str]:
    text = text.strip()
    chunks = []
    start = 0
    while start < len(text):
        end = min(len(text), start + chunk_size)
        chunks.append(text[start:end].strip())
        if end == len(text):
            break
        start = max(end - overlap, start + 1)
    return [chunk for chunk in chunks if chunk]


def retrieve_policies(
    query: str,
    k: int = 4,
    knowledge_dir: str | Path | None = None,
) -> list[dict]:
    query_terms = set(_terms(query))
    if not query_terms or k <= 0:
        return []

    source_dir = Path(knowledge_dir or get_settings().knowledge_base_dir)
    files = sorted(source_dir.glob("*.md"))
    if not files:
        raise FileNotFoundError(f"No markdown files in {source_dir}")

    ranked = []
    for path in files:
        title = path.stem.replace("_", " ")
        for index, chunk in enumerate(_chunks(path.read_text(encoding="utf-8"))):
            counts = Counter(_terms(f"{title} {chunk}"))
            matches = query_terms.intersection(counts)
            if not matches:
                continue
            coverage = len(matches) / len(query_terms)
            frequency = sum(counts[term] for term in matches)
            ranked.append(
                (
                    coverage,
                    frequency,
                    {
                        "source": path.name,
                        "title": title,
                        "content": chunk,
                        "distance": 1.0 - coverage,
                    },
                    index,
                )
            )

    ranked.sort(key=lambda hit: (-hit[0], -hit[1], hit[2]["source"], hit[3]))
    return [hit[2] for hit in ranked[:k]]
