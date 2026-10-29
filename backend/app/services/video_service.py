import json
import logging
import re
import urllib.parse
import urllib.request
from typing import Any

logger = logging.getLogger("learnos.videos")

# In-memory cache to prevent duplicate scraping calls
_VIDEO_CACHE: dict[str, list[dict[str, Any]]] = {}


def search_youtube_videos(query: str, subject: str = "", max_results: int = 4) -> list[dict[str, Any]]:
    """
    Search and scrape top-rated YouTube educational/university video links
    for a given topic and subject.
    No API key required; parses public YouTube search results.
    """
    clean_query = query.strip()
    clean_subj = subject.strip()

    cache_key = f"{clean_subj}::{clean_query}".lower()
    if cache_key in _VIDEO_CACHE:
        return _VIDEO_CACHE[cache_key][:max_results]

    # Enhance query to target university-grade courses and tutorials
    search_terms = f"{clean_query} {clean_subj} tutorial lecture".strip()
    encoded_query = urllib.parse.quote(search_terms)
    url = f"https://www.youtube.com/results?search_query={encoded_query}"

    headers = {
        "User-Agent": (
            "Mozilla/5.0 (Windows NT 10.0; Win64; x64) "
            "AppleWebKit/537.36 (KHTML, like Gecko) "
            "Chrome/124.0.0.0 Safari/537.36"
        ),
        "Accept-Language": "en-US,en;q=0.9",
    }

    results: list[dict[str, Any]] = []

    try:
        req = urllib.request.Request(url, headers=headers)
        with urllib.request.urlopen(req, timeout=7) as response:
            html = response.read().decode("utf-8", errors="ignore")

        # Parse ytInitialData JSON object
        json_match = re.search(r"var ytInitialData = ({.*?});</script>", html)
        if json_match:
            data = json.loads(json_match.group(1))
            try:
                contents = (
                    data.get("contents", {})
                    .get("twoColumnSearchResultsRenderer", {})
                    .get("primaryContents", {})
                    .get("sectionListRenderer", {})
                    .get("contents", [])
                )

                for section in contents:
                    item_section = section.get("itemSectionRenderer", {})
                    for item in item_section.get("contents", []):
                        v = item.get("videoRenderer")
                        if not v:
                            continue

                        vid_id = v.get("videoId")
                        if not vid_id:
                            continue

                        # Extract title
                        title_runs = v.get("title", {}).get("runs", [])
                        title = title_runs[0].get("text", "") if title_runs else ""

                        # Extract channel
                        owner_runs = v.get("ownerText", {}).get("runs", [])
                        channel = owner_runs[0].get("text", "Unknown") if owner_runs else "Unknown"

                        # Extract duration & views
                        duration = v.get("lengthText", {}).get("simpleText", "")
                        views = v.get("viewCountText", {}).get("simpleText", "")

                        # Extract thumbnail
                        thumbnails = v.get("thumbnail", {}).get("thumbnails", [])
                        thumbnail = thumbnails[-1].get("url", "") if thumbnails else f"https://i.ytimg.com/vi/{vid_id}/hqdefault.jpg"

                        results.append({
                            "title": title,
                            "videoId": vid_id,
                            "channel": channel,
                            "duration": duration,
                            "views": views,
                            "url": f"https://www.youtube.com/watch?v={vid_id}",
                            "thumbnail": thumbnail,
                        })

                        if len(results) >= max_results:
                            break

                    if len(results) >= max_results:
                        break

            except Exception as parse_err:
                logger.warning(f"Error parsing ytInitialData contents: {parse_err}")

        # Fallback regex if ytInitialData schema varies
        if not results:
            vid_ids = list(dict.fromkeys(re.findall(r"/watch\?v=([a-zA-Z0-9_-]{11})", html)))
            for vid_id in vid_ids[:max_results]:
                results.append({
                    "title": f"{clean_query} Tutorial",
                    "videoId": vid_id,
                    "channel": "YouTube Educational",
                    "duration": "",
                    "views": "",
                    "url": f"https://www.youtube.com/watch?v={vid_id}",
                    "thumbnail": f"https://i.ytimg.com/vi/{vid_id}/hqdefault.jpg",
                })

    except Exception as exc:
        logger.warning(f"YouTube search request failed: {exc}")

    # Fallback to direct search URL item if network restricts
    if not results:
        results.append({
            "title": f"Top University Lectures for {clean_query}",
            "videoId": "",
            "channel": "YouTube Search",
            "duration": "",
            "views": "",
            "url": f"https://www.youtube.com/results?search_query={encoded_query}",
            "thumbnail": "",
        })

    _VIDEO_CACHE[cache_key] = results
    return results[:max_results]
