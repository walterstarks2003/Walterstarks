"""
YouTube Intelligence Pipeline
Searches YouTube for digital product market trend videos, extracts transcripts,
analyzes with Gemini AI, and writes synthesis to Notion.

Usage:
    python intelligence_pipeline.py

Requirements:
    - .env file with YOUTUBE_API_KEY, GEMINI_API_KEY, NOTION_TOKEN, NOTION_DATABASE_ID
    - YouTube Data API v3 enabled in Google Cloud Console (no IP restrictions on key)
    - Gemini API key with access to gemini-1.5-flash
    - Notion integration token with access to the target database
"""

import os
import json
import ssl
import sys
import time
import datetime
import urllib3
import requests
from dotenv import load_dotenv

# ─────────────────────────────────────────────
# 0. Load environment variables
# ─────────────────────────────────────────────
load_dotenv()

YOUTUBE_API_KEY  = os.getenv("YOUTUBE_API_KEY")
GEMINI_API_KEY   = os.getenv("GEMINI_API_KEY")
NOTION_TOKEN     = os.getenv("NOTION_TOKEN")
NOTION_DB_ID     = os.getenv("NOTION_DATABASE_ID")

for key, val in [
    ("YOUTUBE_API_KEY",    YOUTUBE_API_KEY),
    ("GEMINI_API_KEY",     GEMINI_API_KEY),
    ("NOTION_TOKEN",       NOTION_TOKEN),
    ("NOTION_DATABASE_ID", NOTION_DB_ID),
]:
    if not val:
        raise EnvironmentError(f"Missing required env var: {key}")

print("[✓] Environment variables loaded")

# Suppress SSL warnings (common in corporate/proxy environments)
urllib3.disable_warnings(urllib3.exceptions.InsecureRequestWarning)
ssl._create_default_https_context = ssl._create_unverified_context

# ─────────────────────────────────────────────
# HTTP session (SSL verify off for proxy compat)
# ─────────────────────────────────────────────
session = requests.Session()
session.verify = False

YOUTUBE_BASE = "https://www.googleapis.com/youtube/v3"
GEMINI_BASE  = "https://generativelanguage.googleapis.com/v1beta"
GEMINI_MODEL = "gemini-1.5-flash"

# ─────────────────────────────────────────────
# 1. Search YouTube – 15 most recent videos
# ─────────────────────────────────────────────
SEARCH_QUERY = "digital product market trends"
MAX_RESULTS  = 15
DAYS_BACK    = 7

print(f"\n[→] Searching YouTube for '{SEARCH_QUERY}' (last {DAYS_BACK} days) …")


def youtube_request(endpoint: str, params: dict) -> dict:
    """Make a YouTube Data API v3 request and return parsed JSON."""
    params["key"] = YOUTUBE_API_KEY
    try:
        r = session.get(f"{YOUTUBE_BASE}/{endpoint}", params=params, timeout=20)
        if r.status_code == 403 and r.headers.get("content-type", "").startswith("text/html"):
            print(
                f"\n[✗] YouTube API returned HTTP 403 (HTML). This usually means:\n"
                f"    • The API key has IP restrictions that block this machine's IP.\n"
                f"    • YouTube Data API v3 is not enabled in Google Cloud Console.\n"
                f"    • The API key is invalid or not configured for YouTube.\n"
                f"    Fix: In Google Cloud Console → Credentials → edit your API key\n"
                f"         and remove IP restrictions, or add your current IP to the allowlist.\n"
            )
            sys.exit(1)
        r.raise_for_status()
        return r.json()
    except requests.exceptions.HTTPError as e:
        # Try to extract a useful JSON error message from Google
        try:
            err = e.response.json()
            msg = err.get("error", {}).get("message", str(e))
        except Exception:
            msg = str(e)
        print(f"\n[✗] YouTube API error: {msg}")
        sys.exit(1)


published_after = (
    datetime.datetime.utcnow() - datetime.timedelta(days=DAYS_BACK)
).strftime("%Y-%m-%dT%H:%M:%SZ")

search_data = youtube_request("search", {
    "q":               SEARCH_QUERY,
    "part":            "snippet",
    "type":            "video",
    "order":           "date",
    "maxResults":      MAX_RESULTS,
    "publishedAfter":  published_after,
    "relevanceLanguage": "en",
    "regionCode":      "US",
})

raw_items = search_data.get("items", [])

if not raw_items:
    print(f"[!] No videos in last {DAYS_BACK} days — widening to 30 days …")
    published_after = (
        datetime.datetime.utcnow() - datetime.timedelta(days=30)
    ).strftime("%Y-%m-%dT%H:%M:%SZ")
    search_data = youtube_request("search", {
        "q":               SEARCH_QUERY,
        "part":            "snippet",
        "type":            "video",
        "order":           "date",
        "maxResults":      MAX_RESULTS,
        "publishedAfter":  published_after,
        "relevanceLanguage": "en",
        "regionCode":      "US",
    })
    raw_items = search_data.get("items", [])

# Fetch view counts
video_ids = [item["id"]["videoId"] for item in raw_items]
stats_data = youtube_request("videos", {
    "part": "statistics",
    "id":   ",".join(video_ids),
})
stats_map = {v["id"]: v.get("statistics", {}) for v in stats_data.get("items", [])}

videos = []
for item in raw_items:
    vid_id  = item["id"]["videoId"]
    snippet = item["snippet"]
    views   = int(stats_map.get(vid_id, {}).get("viewCount", 0))
    videos.append({
        "video_id":       vid_id,
        "title":          snippet["title"],
        "channel":        snippet["channelTitle"],
        "views":          views,
        "url":            f"https://www.youtube.com/watch?v={vid_id}",
        "published_date": snippet["publishedAt"],
    })

print(f"[✓] Found {len(videos)} videos:")
for v in videos:
    print(f"    • {v['title'][:70]} | {v['channel']} | {v['views']:,} views")

# ─────────────────────────────────────────────
# 2. Pull transcripts
# ─────────────────────────────────────────────
print("\n[→] Fetching transcripts …")

from youtube_transcript_api import YouTubeTranscriptApi, NoTranscriptFound, TranscriptsDisabled


def get_transcript(video_id: str) -> str | None:
    """Return plain-text transcript string, or None if unavailable.

    Attempt order:
      1. Native English transcript
      2. Any available transcript (auto-generated / other language)
      3. Auto-translated English via translate_languages=["en"]
    """
    try:
        # Attempt 1: prefer a native English track
        segments = YouTubeTranscriptApi.get_transcript(video_id, languages=["en", "en-US", "en-GB"])
        return " ".join(s["text"] for s in segments)
    except (NoTranscriptFound, TranscriptsDisabled):
        pass
    except Exception as exc:
        print(f"    [!] Native-English transcript error for {video_id}: {exc}")

    try:
        # Attempt 2: accept any language, then request English translation
        transcript_list = YouTubeTranscriptApi.list_transcripts(video_id)
        # Try to find a translatable transcript and translate it to English
        for t in transcript_list:
            try:
                segments = t.translate("en").fetch()
                return " ".join(s["text"] for s in segments)
            except Exception:
                continue
    except (NoTranscriptFound, TranscriptsDisabled):
        pass
    except Exception as exc:
        print(f"    [!] Translation fallback error for {video_id}: {exc}")

    return None


for v in videos:
    transcript = get_transcript(v["video_id"])
    v["transcript"] = transcript
    status = f"{len(transcript.split()):,} words" if transcript else "NO TRANSCRIPT"
    print(f"    • {v['title'][:60]} → {status}")

videos_with_transcripts = [v for v in videos if v["transcript"]]
print(f"[✓] {len(videos_with_transcripts)}/{len(videos)} videos have transcripts")

if not videos_with_transcripts:
    print("[!] No transcripts available — pipeline cannot continue.")
    sys.exit(1)

# ─────────────────────────────────────────────
# 3. Per-video Gemini analysis
# ─────────────────────────────────────────────
print("\n[→] Analysing transcripts with Gemini …")


def gemini_generate(prompt: str) -> str:
    """POST to Gemini REST API and return generated text."""
    url = f"{GEMINI_BASE}/models/{GEMINI_MODEL}:generateContent"
    payload = {
        "contents": [{"parts": [{"text": prompt}]}],
        "generationConfig": {"temperature": 0.3, "maxOutputTokens": 2048},
    }
    try:
        r = session.post(url, params={"key": GEMINI_API_KEY}, json=payload, timeout=60)
        if r.status_code == 403 and r.headers.get("content-type", "").startswith("text/html"):
            print(
                f"\n[✗] Gemini API returned HTTP 403 (HTML). This usually means:\n"
                f"    • The API key has IP restrictions that block this machine's IP.\n"
                f"    • The Gemini API (Generative Language API) is not enabled in Google Cloud Console.\n"
                f"    Fix: Ensure the API key has no IP restrictions, or whitelist your IP.\n"
            )
            sys.exit(1)
        r.raise_for_status()
        data = r.json()
        return data["candidates"][0]["content"]["parts"][0]["text"]
    except requests.exceptions.HTTPError as e:
        try:
            err = e.response.json()
            msg = err.get("error", {}).get("message", str(e))
        except Exception:
            msg = str(e)
        raise RuntimeError(f"Gemini API error: {msg}") from e


def parse_json_response(text: str) -> dict:
    """Strip optional markdown fences and parse JSON."""
    text = text.strip()
    if text.startswith("```"):
        lines = text.split("\n")
        lines = [ln for ln in lines if not ln.strip().startswith("```")]
        text = "\n".join(lines).strip()
    return json.loads(text)


PER_VIDEO_PROMPT = """\
You are a product-strategy analyst. Analyse the YouTube video transcript below \
about digital product market trends.

Return ONLY valid JSON (no markdown fences) with exactly these keys:
{{
  "insights":     ["<insight 1>", "<insight 2>", "<insight 3>"],
  "mentions":     ["<tool/product/person mentioned>", ...],
  "trend_signal": "<one-sentence new trend or confirmation>"
}}

TRANSCRIPT:
{transcript}
"""


def analyse_video(video: dict) -> dict:
    transcript = video["transcript"]
    words = transcript.split()
    if len(words) > 8000:
        transcript = " ".join(words[:8000]) + " [truncated]"
    try:
        text = gemini_generate(PER_VIDEO_PROMPT.format(transcript=transcript))
        return parse_json_response(text)
    except json.JSONDecodeError as exc:
        print(f"    [!] JSON parse error for '{video['title'][:40]}': {exc}")
        return {"insights": [], "mentions": [], "trend_signal": "parse error"}
    except Exception as exc:
        print(f"    [!] Gemini error for '{video['title'][:40]}': {exc}")
        return {"insights": [], "mentions": [], "trend_signal": "api error"}


summaries = []
for i, v in enumerate(videos_with_transcripts, 1):
    print(f"    [{i}/{len(videos_with_transcripts)}] {v['title'][:65]} …")
    analysis = analyse_video(v)
    summaries.append({
        "title":    v["title"],
        "channel":  v["channel"],
        "url":      v["url"],
        "published": v["published_date"],
        "analysis": analysis,
    })
    time.sleep(1)  # polite rate limiting

print("[✓] Per-video analysis complete")

# ─────────────────────────────────────────────
# 4. Final synthesis Gemini call
# ─────────────────────────────────────────────
print("\n[→] Generating synthesis with Gemini …")

SYNTHESIS_PROMPT = """\
You are a senior product-strategy consultant. Below are AI-generated summaries \
of {n} YouTube videos about digital product market trends.

Return ONLY valid JSON (no markdown fences) with exactly these keys:
{{
  "dominant_themes":       ["<theme>", ...],
  "emerging_signals":      ["<signal>", ...],
  "strategic_implication": "<2-3 sentence strategic takeaway>"
}}

SUMMARIES:
{summaries_json}
"""

summaries_payload = json.dumps(
    [{"title": s["title"], "analysis": s["analysis"]} for s in summaries],
    indent=2,
)

try:
    synth_text = gemini_generate(
        SYNTHESIS_PROMPT.format(n=len(summaries), summaries_json=summaries_payload)
    )
    synthesis = parse_json_response(synth_text)
except Exception as exc:
    print(f"[!] Synthesis call failed: {exc}")
    synthesis = {
        "dominant_themes":       ["digital products", "market trends"],
        "emerging_signals":      ["AI integration", "platform consolidation"],
        "strategic_implication": "Analysis incomplete due to API error.",
    }

print("[✓] Synthesis:")
print(f"    Dominant themes  : {synthesis.get('dominant_themes')}")
print(f"    Emerging signals : {synthesis.get('emerging_signals')}")
print(f"    Implication      : {synthesis.get('strategic_implication', '')[:120]}")

# ─────────────────────────────────────────────
# 5. Write to Notion
# ─────────────────────────────────────────────
print("\n[→] Writing page to Notion …")

today      = datetime.date.today().isoformat()
week_label = datetime.date.today().strftime("%B %d, %Y")
page_title = f"Digital Product Trends - Week of {week_label}"
source_urls = [s["url"] for s in summaries]


def rt(text: str) -> list:
    """Notion rich_text block for plain text (2000-char limit per segment)."""
    return [{"type": "text", "text": {"content": str(text)[:2000]}}]


def bullet_block(text: str) -> dict:
    return {
        "object": "block",
        "type": "bulleted_list_item",
        "bulleted_list_item": {"rich_text": rt(text)},
    }


def heading2_block(text: str) -> dict:
    return {
        "object": "block",
        "type": "heading_2",
        "heading_2": {"rich_text": rt(text)},
    }


def paragraph_block(text: str) -> dict:
    return {
        "object": "block",
        "type": "paragraph",
        "paragraph": {"rich_text": rt(text)},
    }


children_blocks = [
    heading2_block("Strategic Implication"),
    paragraph_block(synthesis.get("strategic_implication", "")),
    heading2_block("Dominant Themes"),
    *[bullet_block(t) for t in synthesis.get("dominant_themes", [])],
    heading2_block("Emerging Signals"),
    *[bullet_block(s) for s in synthesis.get("emerging_signals", [])],
    heading2_block("Source Videos"),
    *[bullet_block(f"{s['title']} — {s['url']}") for s in summaries],
    heading2_block("Per-Video Insights"),
]
for s in summaries:
    children_blocks.append(paragraph_block(f"▶ {s['title']} ({s['channel']})"))
    for ins in s["analysis"].get("insights", []):
        children_blocks.append(bullet_block(ins))
    ts = s["analysis"].get("trend_signal", "")
    if ts:
        children_blocks.append(paragraph_block(f"Trend signal: {ts}"))

# Full property set – matches the target database schema
properties_full = {
    "Name":       {"title": rt(page_title)},
    "Summary":    {"rich_text": rt(synthesis.get("strategic_implication", ""))},
    "Key Trends": {"rich_text": rt(", ".join(synthesis.get("dominant_themes", [])))},
    "Sources":    {"rich_text": rt("\n".join(source_urls))},
    "Week":       {"date": {"start": today}},
    "Topic":      {"rich_text": rt(SEARCH_QUERY)},
}

notion_headers = {
    "Authorization":  f"Bearer {NOTION_TOKEN}",
    "Content-Type":   "application/json",
    "Notion-Version": "2022-06-28",
}


def create_notion_page(properties: dict) -> requests.Response:
    return session.post(
        "https://api.notion.com/v1/pages",
        headers=notion_headers,
        json={
            "parent":     {"database_id": NOTION_DB_ID},
            "properties": properties,
            "children":   children_blocks,
        },
        timeout=30,
    )


resp = create_notion_page(properties_full)

if resp.status_code not in (200, 201):
    error_detail = ""
    try:
        error_detail = resp.json().get("message", resp.text[:200])
    except Exception:
        error_detail = resp.text[:200]
    print(f"[!] Full properties failed ({resp.status_code}: {error_detail}). Retrying with Name only …")
    resp = create_notion_page({"Name": {"title": rt(page_title)}})

if resp.status_code in (200, 201):
    data = resp.json()
    print(f"[✓] Notion page created: {page_title}")
    print(f"    ID  : {data.get('id', 'unknown')}")
    print(f"    URL : {data.get('url', '')}")
else:
    try:
        error_detail = resp.json().get("message", resp.text[:300])
    except Exception:
        error_detail = resp.text[:300]
    print(f"[✗] Notion API error {resp.status_code}: {error_detail}")

# ─────────────────────────────────────────────
# Done
# ─────────────────────────────────────────────
print("\n[✓] Pipeline complete.")
print(f"    Videos found      : {len(videos)}")
print(f"    Transcripts pulled: {len(videos_with_transcripts)}")
print(f"    Analyses done     : {len(summaries)}")
print(f"    Notion page       : {page_title}")
