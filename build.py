import json, html, shutil, re
from pathlib import Path
from urllib.parse import urlsplit
from datetime import date

root = "https://tecmoworldcupsoccerandyou.github.io/Tecmo_Soccer/"
collections = "players teams events matches posts videos history references".split()


def validate(d):
    ids = {}
    for k in collections:
        ids[k] = set()
        for o in d[k]:
            i = o["id"]
            if not re.fullmatch("[a-z0-9_-]+", i) or i in ids[k]:
                raise ValueError(k + " ID " + i)
            ids[k].add(i)
    for k in ["elo", "k"]:
        if type(d[k]) not in (float, int) or not 0 < d[k] < 10000:
            raise ValueError(k)
    seen = set()
    for k in collections + ["site"]:
        for o in ([d] if k == "site" else d[k]):

            def check(ok):
                if not ok:
                    raise ValueError(k + " " + str(o.get("id", "")))

            for f in ["facebook", "youtube", "image", "source"]:
                if not o.get(f):
                    continue
                if (
                    f == "image"
                    and re.fullmatch(r"assets/[\w.-]+", o[f])
                    and Path(o[f]).is_file()
                ):
                    continue
                u = urlsplit(o[f])
                check(
                    u.scheme == "https"
                    and u.hostname
                    and not re.search(r"[\s\\]", o[f])
                )
                if f == "facebook":
                    check(
                        u.hostname
                        in [
                            "www.facebook.com",
                            "facebook.com",
                            "m.facebook.com",
                            "web.facebook.com",
                        ]
                    )
                if f == "youtube":
                    check(
                        u.hostname
                        in [
                            "www.youtube.com",
                            "youtube.com",
                            "m.youtube.com",
                            "youtu.be",
                        ]
                    )
            if k == "site":
                continue
            if (
                k == "posts"
                and o.get("facebook")
                and not re.search(
                    r"/(posts|permalink)/[a-zA-Z0-9]+|[?&](story_fbid|multi_permalinks)=|/share/p/",
                    o["facebook"],
                )
            ):
                raise ValueError("Cần liên kết bài Facebook")
            if k in ["matches", "posts", "videos", "history", "references"] or o.get(
                "date"
            ):
                check((k=="matches" and re.fullmatch(r"[12][0-9]{3}",o["date"])) or date.fromisoformat(o["date"]).isoformat() == o["date"])
            if k in ["players", "events", "teams"]:
                check(o["name"].strip())
            if k in ["posts", "videos", "history"]:
                check(o["title"].strip())
            if k == "videos":
                check(o.get("youtube"))
            if k == "references":
                check(o.get("source") and o["type"] in ["EURO", "World Cup"])
            for f, t in [
                ("a", "players"),
                ("b", "players"),
                ("champion", "players"), ("otherChampion","players"),
                ("event", "events"),
                ("match", "matches"),
                ("teamA", "teams"),
                ("teamB", "teams"),
                ("post", "posts"),
            ]:
                if o.get(f):
                    check(o[f] in ids[t])
            for f in ["players", "teams"]:
                check(set(o.get(f, [])) <= ids[f])
            if k == "events":
                points = o.get("points", [3, 1, 0])
                check(len(points) == 3 and all(type(v) == int for v in points))
                check(set(o.get("order", [])) <= set(["pts", "gd", "g", "w", "h2h"]))
            if k == "matches":
                check(
                    o["a"] != o["b"]
                    and o["a"] in ids["players"]
                    and o["b"] in ids["players"]
                )
            if k == "references" or (
                k == "matches" and not (o.get("x") is None and o.get("y") is None)
            ):
                check(all(type(o[f]) == int and 0 <= o[f] <= 999 for f in ["x", "y"]))
            if k == "posts" and o.get("facebook"):
                key = postkey(o["facebook"])
                check(key not in seen)
                seen.add(key)


def postkey(url):
    from urllib.parse import parse_qs

    u = urlsplit(url)
    m = re.search("/(?:posts|permalink)/([a-zA-Z0-9]+)", u.path)
    q = parse_qs(u.query)
    return (
        m[1]
        if m
        else (q.get("story_fbid") or q.get("multi_permalinks") or [u.path.rstrip("/")])[
            0
        ]
    )


def build(d=None, out=Path("docs")):
    d = d or json.load(open("data/site.json", encoding="utf8"))
    validate(d)
    if out.exists():
        shutil.rmtree(out)
    out.mkdir(parents=True)
    (out / ".nojekyll").touch()
    shutil.copytree("assets", out / "assets")
    for f in ["app.js", "stats.js", "style.css"]:
        shutil.copy(f, out)
    (out / "data.json").write_text(json.dumps(d, ensure_ascii=False, allow_nan=False), encoding="utf8")
    urls = []

    def page(path, title, desc="", image=""):
        script = "app.js?v=player-results-1" if path.startswith(("thong-ke/", "game-thu/")) else "app.js"
        folder = out / path
        folder.mkdir(parents=True, exist_ok=True)
        url = root + path
        urls.append(url)
        esc = html.escape
        title = esc((title + " | " if title else "") + d["name"])
        desc = esc(
            desc
            or "Tin tức, hồ sơ game thủ, kết quả, thống kê và lịch sử cộng đồng Tecmo Việt Nam."
        )
        (folder / "index.html").write_text(
            f"""<!doctype html><html lang="vi"><head><meta charset="utf-8"><base href="/Tecmo_Soccer/">
<meta name="viewport" content="width=device-width,initial-scale=1"><title>{title}</title>
<meta name="description" content="{desc}"><link rel="canonical" href="{url}">
<meta property="og:title" content="{title}"><meta property="og:description" content="{desc}">
<meta property="og:url" content="{url}"><meta property="og:image" content="{esc(image if image.startswith('https:') else root+(image or 'assets/san-co.png'))}">
<link rel="icon" href="assets/logo.svg"><link rel="stylesheet" href="style.css"></head>
<body><header></header><main><h1>{title}</h1><p>{desc}</p></main><footer></footer><script type="module" src="{script}"></script></body></html>""", encoding="utf8"
        )

    for p, t in zip(
        [
            "",
            "tin-tuc",
            "giai-dau",
            "game-thu",
            "doi-dau",
            "thong-ke",
            "khoanh-khac-an-tuong",
            "tecmo-va-khoa-hoc",
            "goc-hai-huoc-va-an-tuong",
            "video",
            "lich-su",
            "gioi-thieu",
            "tim-kiem",
        ],
        [
            "",
            "Tin tức",
            "Giải đấu",
            "Game thủ",
            "Đối đầu",
            "Thống kê",
            "Khoảnh khắc ấn tượng",
            "Tecmo và khoa học",
            "Góc Hài hước",
            "Video",
            "Biên niên sử",
            "Giới thiệu",
            "Tìm kiếm",
        ],
    ):
        page(p + "/" if p else "", t, image="" if p else "assets/FB_IMG_1797479790224.jpg")
    for k, path in [
        ("players", "game-thu"),
        ("events", "giai-dau"),
        ("posts", "tin-tuc"),
    ]:
        for o in d[k]:
            page(
                path + "/" + o["id"] + "/",
                o.get("title") or o["name"],
                o.get("summary") or o.get("bio", ""),
                o.get("image", ""),
            )
    (out / "sitemap.xml").write_text(
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'
        + "".join("<url><loc>" + url + "</loc></url>" for url in urls)
        + "</urlset>"
    )
    (out / "robots.txt").write_text(
        "User-agent: *\nAllow: /\nSitemap: " + root + "sitemap.xml\n"
    )


if __name__ == "__main__":
    build()
