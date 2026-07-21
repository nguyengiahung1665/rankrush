#!/usr/bin/env python3
"""Extract multiple-choice questions from a PDF.

Input: raw PDF bytes on stdin.
Output: UTF-8 JSON on stdout.

Supports:
- text-based PDFs with questions formatted as "Câu N:"
- four answer options A/B/C/D
- correct answer indicated by a PDF highlight annotation
- correct answer indicated by bold formatting
- explicit lines such as "Đáp án: B"
"""

from __future__ import annotations

import json
import re
import sys
from typing import Any

try:
    import fitz  # PyMuPDF
except Exception as exc:  # pragma: no cover - user environment error
    print(
        json.dumps(
            {
                "success": False,
                "error": "Thiếu thư viện PyMuPDF. Chạy: py -m pip install pymupdf",
                "detail": str(exc),
            },
            ensure_ascii=False,
        )
    )
    raise SystemExit(2)


def _page_lines(page: fitz.Page) -> list[dict[str, Any]]:
    highlight_rects: list[fitz.Rect] = []
    annotations = page.annots()
    if annotations:
        for annotation in annotations:
            if annotation.type[1] != "Highlight":
                continue
            vertices = annotation.vertices
            if vertices and len(vertices) >= 4:
                for offset in range(0, len(vertices), 4):
                    quad = vertices[offset : offset + 4]
                    if len(quad) != 4:
                        continue
                    xs = [point[0] for point in quad]
                    ys = [point[1] for point in quad]
                    highlight_rects.append(
                        fitz.Rect(min(xs), min(ys), max(xs), max(ys))
                    )
            else:
                highlight_rects.append(annotation.rect)

    data = page.get_text("dict", sort=True)
    lines: list[dict[str, Any]] = []
    for block in data.get("blocks", []):
        for line in block.get("lines", []):
            pieces: list[dict[str, Any]] = []
            for span in line.get("spans", []):
                text = str(span.get("text", ""))
                if not text.strip():
                    continue
                rectangle = fitz.Rect(span["bbox"])
                highlighted = any(
                    ((rectangle & mark).get_area() / max(rectangle.get_area(), 1)) > 0.08
                    for mark in highlight_rects
                )
                font_name = str(span.get("font", "")).lower()
                flags = int(span.get("flags", 0))
                pieces.append(
                    {
                        "text": text,
                        "highlighted": highlighted,
                        "bold": "bold" in font_name or bool(flags & 16),
                        "bbox": span["bbox"],
                    }
                )
            if pieces:
                pieces.sort(key=lambda item: item["bbox"][0])
                lines.append(
                    {
                        "pieces": pieces,
                        "y": min(item["bbox"][1] for item in pieces),
                    }
                )
    lines.sort(key=lambda item: item["y"])
    return lines


def _tokens(line: dict[str, Any]) -> list[dict[str, Any]]:
    result: list[dict[str, Any]] = []
    for piece in line["pieces"]:
        for token in re.findall(r"\S+", piece["text"]):
            result.append(
                {
                    "text": token,
                    "highlighted": piece["highlighted"],
                    "bold": piece["bold"],
                }
            )
    return result


def _option_segments(tokens: list[dict[str, Any]]) -> list[dict[str, Any]]:
    starts: list[tuple[int, str, str]] = []
    for index, token in enumerate(tokens):
        match = re.match(r"^([ABCD])[.):-](.*)$", token["text"], re.IGNORECASE)
        if match:
            starts.append((index, match.group(1).upper(), match.group(2)))

    segments: list[dict[str, Any]] = []
    for position, (start, letter, marker_tail) in enumerate(starts):
        end = starts[position + 1][0] if position + 1 < len(starts) else len(tokens)
        segment_tokens = tokens[start:end]
        words: list[str] = []
        if marker_tail:
            words.append(marker_tail)
        words.extend(token["text"] for token in segment_tokens[1:])
        segments.append(
            {
                "letter": letter,
                "content": " ".join(words).strip(),
                "highlighted": any(token["highlighted"] for token in segment_tokens),
                "boldRatio": sum(1 for token in segment_tokens if token["bold"])
                / max(1, len(segment_tokens)),
            }
        )
    return segments


def extract_questions(pdf_bytes: bytes) -> dict[str, Any]:
    document = fitz.open(stream=pdf_bytes, filetype="pdf")
    questions: list[dict[str, Any]] = []
    current: dict[str, Any] | None = None
    state = "content"

    for page_index, page in enumerate(document):
        for line in _page_lines(page):
            tokens = _tokens(line)
            text = " ".join(token["text"] for token in tokens).strip()
            if not text:
                continue

            question_match = re.match(r"^Câu\s*(\d+)\s*:\s*(.*)$", text, re.IGNORECASE)
            if question_match:
                if current:
                    questions.append(current)
                current = {
                    "sourceNumber": question_match.group(1),
                    "content": question_match.group(2).strip(),
                    "options": {},
                    "optionMeta": {},
                    "correctAnswer": None,
                    "pages": [page_index + 1],
                }
                state = "content"
                continue

            if current is None:
                continue
            if page_index + 1 not in current["pages"]:
                current["pages"].append(page_index + 1)

            segments = _option_segments(tokens)
            if segments:
                for segment in segments:
                    letter = segment["letter"]
                    current["options"][letter] = segment["content"]
                    current["optionMeta"][letter] = {
                        "highlighted": segment["highlighted"],
                        "boldRatio": segment["boldRatio"],
                    }
                    if segment["highlighted"]:
                        current["correctAnswer"] = letter
                    state = letter

                if not any(segment["highlighted"] for segment in segments):
                    bold_candidates = [
                        segment for segment in segments if segment["boldRatio"] >= 0.60
                    ]
                    if len(bold_candidates) == 1:
                        current["correctAnswer"] = bold_candidates[0]["letter"]
                continue

            explicit_answer = re.match(
                r"^(?:Đáp\s*án|Dap\s*an|Answer)\s*[:=-]\s*([ABCD])",
                text,
                re.IGNORECASE,
            )
            if explicit_answer:
                current["correctAnswer"] = explicit_answer.group(1).upper()
                continue

            if re.match(r"^CLO\d", text, re.IGNORECASE):
                continue

            if state in {"A", "B", "C", "D"} and state in current["options"]:
                current["options"][state] = (
                    current["options"][state] + " " + text
                ).strip()
                meta = current["optionMeta"].setdefault(
                    state, {"highlighted": False, "boldRatio": 0.0}
                )
                if any(token["highlighted"] for token in tokens):
                    meta["highlighted"] = True
                    current["correctAnswer"] = state
                bold_ratio = sum(1 for token in tokens if token["bold"]) / max(
                    1, len(tokens)
                )
                meta["boldRatio"] = max(meta["boldRatio"], bold_ratio)
            else:
                current["content"] = (current["content"] + " " + text).strip()

    if current:
        questions.append(current)

    # Infer a correct answer when exactly one option is bold.
    for question in questions:
        if question["correctAnswer"] is not None:
            continue
        bold_options = [
            letter
            for letter, metadata in question["optionMeta"].items()
            if metadata.get("boldRatio", 0) >= 0.60
        ]
        if len(bold_options) == 1:
            question["correctAnswer"] = bold_options[0]

    valid: list[dict[str, Any]] = []
    skipped: list[dict[str, Any]] = []
    unresolved: list[dict[str, Any]] = []
    for index, question in enumerate(questions, start=1):
        missing_options = [
            letter
            for letter in "ABCD"
            if not str(question["options"].get(letter, "")).strip()
        ]
        answer = question["correctAnswer"]
        structural_reasons: list[str] = []
        if not question["content"].strip():
            structural_reasons.append("thiếu nội dung")
        if missing_options:
            structural_reasons.append("thiếu lựa chọn " + ", ".join(missing_options))

        if structural_reasons:
            skipped.append(
                {
                    "index": index,
                    "sourceNumber": question["sourceNumber"],
                    "pages": question["pages"],
                    "reason": "; ".join(structural_reasons),
                    "content": question["content"][:160],
                }
            )
            continue

        answer_missing = answer not in {"A", "B", "C", "D"}
        if answer_missing:
            unresolved.append(
                {
                    "index": index,
                    "sourceNumber": question["sourceNumber"],
                    "pages": question["pages"],
                    "reason": "chưa xác định được đáp án đúng; có thể hoàn thiện tự động",
                    "content": question["content"][:160],
                }
            )

        valid.append(
            {
                "content": question["content"].strip(),
                "optionA": question["options"]["A"].strip(),
                "optionB": question["options"]["B"].strip(),
                "optionC": question["options"]["C"].strip(),
                "optionD": question["options"]["D"].strip(),
                "correctAnswer": answer if not answer_missing else "",
                "difficulty": "MEDIUM",
                "category": "Tổng hợp PDF",
                "score": 100,
                "status": "ACTIVE",
                "sourcePage": min(question["pages"]),
                "sourceNumber": question["sourceNumber"],
                "answerMissing": answer_missing,
            }
        )

    return {
        "success": True,
        "totalDetected": len(questions),
        "questions": valid,
        "skipped": skipped,
        "unresolved": unresolved,
    }


def main() -> None:
    pdf_bytes = sys.stdin.buffer.read()
    if not pdf_bytes:
        print(
            json.dumps(
                {"success": False, "error": "Không nhận được dữ liệu PDF"},
                ensure_ascii=False,
            )
        )
        raise SystemExit(1)
    try:
        result = extract_questions(pdf_bytes)
    except Exception as exc:  # pragma: no cover - depends on PDF corruption
        print(
            json.dumps(
                {"success": False, "error": f"Không thể phân tích PDF: {exc}"},
                ensure_ascii=False,
            )
        )
        raise SystemExit(1)
    print(json.dumps(result, ensure_ascii=False))


if __name__ == "__main__":
    main()
