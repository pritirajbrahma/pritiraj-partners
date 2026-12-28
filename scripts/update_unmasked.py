#!/usr/bin/env python3
"""Refresh the "Latest from Unmasked" strip on the home page.

Reads the public RSS feed of the Unmasked by Pritiraj YouTube channel and
rewrites the cards between the unmasked:start and unmasked:end markers in
index.html with the newest videos (up to three, Shorts left out).

Run by .github/workflows/unmasked.yml once a day. Standard library only.

  python3 scripts/update_unmasked.py              # live feed
  python3 scripts/update_unmasked.py --feed f.xml # a saved feed (testing)
"""
import argparse
import datetime as dt
import html
import re
import sys
import urllib.error
import urllib.request
import xml.etree.ElementTree as ET
from pathlib import Path

HANDLE = "UnmaskedByPritiraj"
# Fill in once known to skip the handle lookup; the script finds it if blank.
CHANNEL_ID = ""
MAX_VIDEOS = 3
ROOT = Path(__file__).resolve().parent.parent
PAGE = ROOT / "index.html"
START, END = "<!-- unmasked:start -->", "<!-- unmasked:end -->"
UA = "Mozilla/5.0 (compatible; pritirajbrahma.in site updater)"
NS = {
    "a": "http://www.w3.org/2005/Atom",
    "yt": "http://www.youtube.com/xml/schemas/2015",
    "media": "http://search.yahoo.com/mrss/",
}
IST = dt.timezone(dt.timedelta(hours=5, minutes=30))


def get(url, method="GET"):
    req = urllib.request.Request(url, method=method, headers={"User-Agent": UA, "Accept-Language": "en"})
    return urllib.request.urlopen(req, timeout=30)


def channel_id():
    if CHANNEL_ID:
        return CHANNEL_ID
    page = get(f"https://www.youtube.com/@{HANDLE}").read().decode("utf-8", "replace")
    for pat in (r'feeds/videos\.xml\?channel_id=(UC[\w-]{22})', r'"externalId":"(UC[\w-]{22})"',
                r'"channelId":"(UC[\w-]{22})"'):
        m = re.search(pat, page)
        if m:
            return m.group(1)
    raise RuntimeError("channel id not found on the channel page")


def is_short(vid):
    """A Short answers 200 at /shorts/ID; an ordinary video redirects."""
    try:
        req = urllib.request.Request(f"https://www.youtube.com/shorts/{vid}", method="HEAD", headers={"User-Agent": UA})
        opener = urllib.request.build_opener(NoRedirect)
        return opener.open(req, timeout=20).status == 200
    except urllib.error.HTTPError:
        return False
    except Exception:
        return False


class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, *a, **k):
        return None


def thumb(vid, offline):
    best = f"https://i.ytimg.com/vi/{vid}/maxresdefault.jpg"
    if offline:
        return best
    try:
        if get(best, "HEAD").status == 200:
            return best
    except Exception:
        pass
    return f"https://i.ytimg.com/vi/{vid}/hqdefault.jpg"


def summary(text, limit=190):
    for para in (text or "").split("\n"):
        para = para.strip()
        if para and not para.startswith("#"):
            break
    else:
        return ""
    if len(para) <= limit:
        return para
    cut = para[:limit].rsplit(" ", 1)[0].rstrip(",;:")
    return cut + "\u2026"


def parse(xml_text, offline=False):
    root = ET.fromstring(xml_text)
    out = []
    for e in root.findall("a:entry", NS):
        vid = e.findtext("yt:videoId", "", NS).strip()
        title = e.findtext("a:title", "", NS).strip()
        if not vid or not title:
            continue
        if not offline and is_short(vid):
            continue
        when = dt.datetime.fromisoformat(e.findtext("a:published", "", NS).replace("Z", "+00:00")).astimezone(IST)
        desc = e.findtext("media:group/media:description", "", NS)
        out.append({"id": vid, "title": title, "date": when, "desc": summary(desc), "thumb": thumb(vid, offline)})
        if len(out) == MAX_VIDEOS:
            break
    return out


def card(v, lead):
    esc = lambda s: html.escape(s, quote=True)
    date = f"{v['date'].day} {v['date']:%b %Y}"
    kicker = "Latest episode" if lead else "Episode"
    return (
        f'<a class="vcard rv" href="https://www.youtube.com/watch?v={esc(v["id"])}" target="_blank" rel="noopener">'
        f'<span class="vth"><img src="{esc(v["thumb"])}" alt="{esc(v["title"])}" width="1280" height="720" loading="lazy" decoding="async"><span class="vpl" aria-hidden="true"></span></span>'
        f'<span class="vtx"><span class="rk">{kicker}</span><b>{esc(v["title"])}</b>'
        + (f'<span class="rs">{esc(v["desc"])}</span>' if v["desc"] else "")
        + f'<span class="rm2"><span>{date}</span><span class="go2">Watch on YouTube</span></span></span></a>'
    )


def block(videos):
    cards = "".join(card(v, i == 0) for i, v in enumerate(videos))
    return f'{START}<div class="uvg n{len(videos)}">{cards}</div>{END}'


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--feed", help="read a saved feed instead of the live one")
    ap.add_argument("--page", default=str(PAGE))
    args = ap.parse_args()
    try:
        if args.feed:
            xml_text, offline = Path(args.feed).read_text(encoding="utf-8"), True
        else:
            cid = channel_id()
            xml_text = get(f"https://www.youtube.com/feeds/videos.xml?channel_id={cid}").read().decode("utf-8")
            offline = False
        videos = parse(xml_text, offline)
    except Exception as exc:  # keep the page as it is on any network or feed error
        print(f"::warning::Unmasked feed not read, page left as it is: {exc}")
        return 0
    if not videos:
        print("::warning::Feed had no videos, page left as it is")
        return 0
    page = Path(args.page)
    s = page.read_text(encoding="utf-8")
    i, j = s.find(START), s.find(END)
    if i < 0 or j < i:
        print("The home page carries no Unmasked strip, nothing to refresh")
        return 0
    new = s[:i] + block(videos) + s[j + len(END):]
    if new == s:
        print("No change")
        return 0
    page.write_text(new, encoding="utf-8")
    print(f"Updated with {len(videos)} video(s): " + "; ".join(v["title"] for v in videos))
    return 0


if __name__ == "__main__":
    sys.exit(main())
