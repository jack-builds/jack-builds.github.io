#!/usr/bin/env python3
"""Digest for the site-autopost job.

Reads Jack's recent Hermes sessions from state.db, the site's existing content,
the publish ledger, and recent git activity in his project repos, then prints a
compact markdown digest the agent can turn into 0–2 posts.

Usage:
  python3 scripts/autopost-digest.py [--since-hours 30] [--max-sessions 20]
                                     [--max-chars 24000]
"""
from __future__ import annotations

import argparse
import datetime as dt
import json
import os
import re
import sqlite3
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
HOME = Path.home()
STATE_DB = Path(os.environ.get("HERMES_STATE_DB", str(HOME / ".hermes" / "state.db")))
LEDGER = ROOT / "scripts" / "autopost" / "ledger.json"
CONTENT_DIRS = {
    "notes": ROOT / "src" / "content" / "notes",
    "work": ROOT / "src" / "content" / "work",
}
PROJECT_DIRS = [
    HOME / "atlas" / "10-projects",
    HOME / "atlas" / "20-automation",
]
EXTRA_REPOS = [HOME / "homelab-ops"]


def clean(text: str) -> str:
    if not text:
        return ""
    text = re.sub(r"<memory-context>.*?</memory-context>", " ", text, flags=re.S)
    text = re.split(r"--- Attached Context ---", text)[0]
    text = re.sub(r"\[Image attached at: [^\]]+\]", "", text)
    text = re.sub(r"\[screenshot\]", "", text)
    return re.sub(r"\s+", " ", text).strip()


def truncate(text: str, limit: int) -> str:
    if len(text) <= limit:
        return text
    return text[: limit - 1].rstrip() + "…"


def read_frontmatter(path: Path) -> dict:
    try:
        text = path.read_text(encoding="utf-8")
    except OSError:
        return {}
    if not text.startswith("---"):
        return {}
    parts = text.split("---", 2)
    if len(parts) < 3:
        return {}
    out: dict[str, str] = {}
    for line in parts[1].splitlines():
        if ":" not in line or line[:1].isspace():
            continue
        key, value = line.split(":", 1)
        value = re.sub(r"\s+#.*$", "", value).strip()
        if value.startswith('"') and value.endswith('"'):
            try:
                value = json.loads(value)
            except Exception:
                value = value.strip('"')
        elif value.startswith("[") and value.endswith("]"):
            try:
                value = json.loads(value)
            except Exception:
                value = value.strip("[]")
        out[key.strip()] = value
    return out


def fmt_ts(ts: float | None) -> str:
    if not ts:
        return "?"
    return dt.datetime.fromtimestamp(ts).strftime("%Y-%m-%d %H:%M")


def read_sessions(since_ts: float, max_sessions: int) -> list[dict]:
    if not STATE_DB.exists():
        return []
    con = sqlite3.connect(f"file:{STATE_DB}?mode=ro", uri=True, timeout=10)
    con.row_factory = sqlite3.Row
    rows = con.execute(
        """
        SELECT id, title, source, started_at,
               COALESCE(last_activity_at, started_at) AS activity,
               message_count
        FROM sessions
        WHERE source NOT IN ('cron', 'subagent')
          AND COALESCE(last_activity_at, started_at) >= ?
          AND COALESCE(title, '') <> ''
          AND message_count > 0
        ORDER BY activity DESC
        LIMIT ?
        """,
        (since_ts, max_sessions),
    ).fetchall()

    sessions: list[dict] = []
    for row in rows:
        msgs = con.execute(
            """
            SELECT role, content FROM messages
            WHERE session_id = ? AND role IN ('user', 'assistant')
              AND COALESCE(content, '') <> ''
            ORDER BY COALESCE(timestamp, 0), id
            """,
            (row["id"],),
        ).fetchall()
        users: list[str] = []
        assistants: list[str] = []
        for m in msgs:
            c = clean(m["content"] or "")
            if len(c) < 2:
                continue
            if m["role"] == "user":
                users.append(c)
            elif len(c) >= 200:
                assistants.append(c)
        sessions.append(
            {
                "id": row["id"],
                "title": row["title"],
                "source": row["source"],
                "activity": row["activity"],
                "message_count": row["message_count"],
                "users": users[-6:],
                "assistants": assistants[-2:],
            }
        )
    con.close()
    return sessions


def published_section() -> list[str]:
    lines = ["## Already published on the site", ""]
    for label, directory in CONTENT_DIRS.items():
        entries = []
        if directory.exists():
            for f in sorted(directory.glob("*.md*")):
                fm = read_frontmatter(f)
                date = str(fm.get("date") or fm.get("year") or "")
                status = f" [{fm['status']}]" if fm.get("status") else ""
                entries.append((date, f"{f.stem}{status} — {fm.get('title', '(no title)')}"))
        entries.sort(reverse=True)
        lines.append(f"**{label}** ({len(entries)}):")
        for _, text in entries:
            lines.append(f"- {text}")
        lines.append("")
    return lines


def ledger_section() -> list[str]:
    lines = ["## Agent publish ledger (scripts/autopost/ledger.json)", ""]
    if not LEDGER.exists():
        lines.append("- (no ledger yet)")
        return lines
    try:
        data = json.loads(LEDGER.read_text(encoding="utf-8"))
    except Exception:
        lines.append("- (ledger unreadable)")
        return lines
    posts = data.get("posts", []) if isinstance(data, dict) else []
    if not posts:
        lines.append("- (empty)")
    for p in posts[-30:]:
        lines.append(
            f"- {p.get('key', '?')} — {p.get('title', '?')} (published {str(p.get('published_at', '?'))[:10]})"
        )
    return lines


def project_activity(since_iso: str) -> list[str]:
    lines = ["## Project repo activity in the window", ""]
    repos: list[Path] = []
    for base in PROJECT_DIRS:
        if base.exists():
            for child in sorted(base.iterdir()):
                if (child / ".git").exists() and child.resolve() != ROOT.resolve():
                    repos.append(child)
    for extra in EXTRA_REPOS:
        if (extra / ".git").exists():
            repos.append(extra)

    found = False
    for repo in repos:
        try:
            r = subprocess.run(
                ["git", "-C", str(repo), "log", f"--since={since_iso}", "--date=short",
                 "--pretty=format:%ad %s", "-n", "12"],
                capture_output=True, text=True, timeout=20,
            )
        except Exception:
            continue
        commits = [ln for ln in r.stdout.splitlines() if ln.strip()]
        if not commits:
            continue
        found = True
        lines.append(f"**{repo.name}** ({len(commits)} commits):")
        for c in commits:
            lines.append(f"- {c}")
        lines.append("")
    if not found:
        lines.append("- (no commits in the window)")
    return lines


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("--since-hours", type=float, default=30.0)
    ap.add_argument("--max-sessions", type=int, default=20)
    ap.add_argument("--max-chars", type=int, default=24000)
    args = ap.parse_args()

    now = dt.datetime.now()
    since = now - dt.timedelta(hours=args.since_hours)
    since_ts = since.timestamp()
    since_iso = since.isoformat(timespec="seconds")
    max_session_chars = 5200

    head = [
        f"# Site autopost digest — window {since.strftime('%Y-%m-%d %H:%M')} → {now.strftime('%Y-%m-%d %H:%M')} (local)",
        "",
        "Sessions, project activity, and what the site already covers. Sources are session ids; "
        "quote only facts visible here or in the repo.",
        "",
    ]
    tail: list[str] = []
    tail += published_section()
    tail += ledger_section()
    tail += project_activity(since_iso)

    sessions = read_sessions(since_ts, args.max_sessions)
    sess_lines = [f"## Recent sessions ({len(sessions)} in window)", ""]
    if not sessions:
        sess_lines.append("- (no titled sessions in the window)")
    for s in sessions:
        block: list[str] = [
            f"### {s['title']}",
            f"- session: `{s['id']}` · {fmt_ts(s['activity'])} · {s['source']} · {s['message_count']} msgs",
        ]
        if s["users"]:
            block.append("- user said:")
            for u in s["users"]:
                block.append(f"  - {truncate(u, 420)}")
        if s["assistants"]:
            block.append("- assistant concluded:")
            for a in s["assistants"]:
                block.append(f"  - {truncate(a, 1100)}")
        block.append("")
        block_text = "\n".join(block)
        if len(block_text) > max_session_chars:
            block_text = truncate(block_text, max_session_chars)
        sess_lines.append(block_text)

    head_text = "\n".join(head)
    tail_text = "\n".join(tail)
    budget = args.max_chars - len(head_text) - len(tail_text)
    kept: list[str] = []
    used = 0
    for chunk in sess_lines[2:]:
        if used + len(chunk) > budget:
            break
        kept.append(chunk)
        used += len(chunk)

    out = head_text + "\n" + "\n".join(sess_lines[:2]) + "\n" + "\n".join(kept)
    if len(kept) < len(sess_lines[2:]):
        out += f"\n({len(sess_lines[2:]) - len(kept)} more session(s) trimmed for length)\n"
    out += "\n" + tail_text + "\n"
    print(out)


if __name__ == "__main__":
    main()
