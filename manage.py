"""Nhập bảng tính cục bộ. Mặc định chỉ tạo bản xem trước."""

import argparse, csv, hashlib, json, re, unicodedata, copy
from pathlib import Path
from datetime import datetime, date
from build import validate, postkey, collections, build


def norm(s):
    return re.sub(
        "[^a-z0-9]+",
        "-",
        unicodedata.normalize("NFD", str(s).lower().replace("đ", "d"))
        .encode("ascii", "ignore")
        .decode(),
    ).strip("-")


def read(path, sheet=None):
    if path.suffix.lower() == ".xlsx":
        import openpyxl

        w = openpyxl.load_workbook(path, read_only=True, data_only=True)
        for row in (w[sheet] if sheet else w.active).rows:
            yield [c.value for c in row]
        w.close()
    else:
        with path.open(encoding="utf-8-sig", newline="") as file:
            first = file.readline()
            file.seek(0)
            yield from csv.reader(file, delimiter=max(",;\t", key=first.count))


fields = dict(
    players="name aliases image bio style",
    teams="name",
    events="name season type end format players teams champion cup points order image",
    matches="a b x y event teamA teamB round youtube",
    posts="author title summary body facebook youtube category tags players event match image featured research science humor eventArticle",
    videos="title youtube players event match round post",
    history="title body image event match players",
    references="type source x y",
)
headers = {
    "ngay": "date",
    "ngay-dang": "date",
    "ngay-thi-dau": "date",
    "tieu-de": "title",
    "tac-gia": "author",
    "tom-tat": "summary",
    "trich-doan": "summary",
    "noi-dung": "summary",
    "duong-dan": "facebook",
    "link": "facebook",
    "url": "facebook",
    "game-thu-1": "a",
    "game-thu-2": "b",
    "ban-1": "x",
    "ban-2": "y",
    "giai-dau": "event",
    "chuyen-muc": "category",
    "ten": "name",
    "vong": "round",
    "ty-so": "score",
}


def parse_date(s):
    for fmt in ["%Y-%m-%d", "%d/%m/%Y", "%d-%m-%Y", "%Y-%m-%d %H:%M:%S"]:
        try:
            return datetime.strptime(s, fmt).date().isoformat()
        except ValueError:
            pass
    raise ValueError("ngày")


def convert(db, k, values):
    def resolve(key, t):
        found = [
            p["id"]
            for p in db[t]
            if norm(key)
            in [
                norm(v)
                for v in [
                    p["id"],
                    p["name"],
                    *p.get("aliases", []),
                    p["name"] + " " + str(p.get("season", "")),
                ]
            ]
        ]
        if len(found) != 1:
            raise ValueError("không rõ " + t + " " + key)
        return found[0]

    o = {}
    for key, v in values.items():
        if v is None or not str(v).strip():
            continue
        s = str(v).strip()
        if key == "date":
            s = parse_date(s)
        if key in ["a", "b", "champion"]:
            s = resolve(s, "players")
        if key in ["teamA", "teamB"]:
            s = resolve(s, "teams")
        if key == "event":
            s = resolve(s, "events")
        if key in ["players", "teams", "aliases", "tags", "order", "points"]:
            s = [i.strip() for i in s.split("|") if i.strip()]
            if key in ["players", "teams"]:
                s = [resolve(i, key) for i in s]
            if key == "points":
                s = list(map(int, s))
        if key in ["research", "featured", "science", "humor", "eventArticle", "cup"]:
            if norm(s) not in ["true", "false", "1", "0", "co", "khong"]:
                raise ValueError(key)
            s = norm(s) in ["true", "1", "co"]
        if key == "score":
            match = re.fullmatch(r"(\d+)\s*[-:]\s*(\d+)", s)
            if (
                not match
                or values.get("x") not in (None, "")
                or values.get("y") not in (None, "")
            ):
                raise ValueError("tỷ số")
            o["x"], o["y"] = map(int, match.groups())
            continue
        if key in ["x", "y"]:
            s = int(s)
        o[key] = s
    if k == "posts" and "title" not in o and o.get("summary"):
        o["title"] = o["summary"][:90]
    if k == "matches" and ("x" in o) != ("y" in o):
        raise ValueError("thiếu bàn thắng")
    return o


def run(db, k, lines, update=False, delete=False):
    stats = dict(new=0, updated=0, duplicates=0, deleted=0, errors=0)
    names = next(lines)
    allowed = ["id", "date"] + fields[k].split() + (["score"] if k == "matches" else [])
    keys = [
        headers.get(norm(n), next((f for f in allowed if norm(n) == norm(f)), None))
        for n in names
    ]
    valid = [key for key in keys if key in allowed]
    if not valid or len(valid) != len(set(valid)):
        raise ValueError("Kiểm tra tiêu đề cột")
    if (
        k == "matches"
        and not delete
        and not ("score" in valid or {"x", "y"} <= set(valid))
    ):
        raise ValueError("Cần cột score hoặc x,y, để trống nếu chưa đấu")
    print("Cột đọc:", valid)
    items = db[k]
    index = {v["id"]: v for v in items}
    links = {
        postkey(v["facebook"]): v["id"]
        for v in items
        if k == "posts" and v.get("facebook")
    }
    for n, row in enumerate(lines, 2):
        if not any(str(x or "").strip() for x in row):
            continue
        try:
            if len(row) > len(keys):
                raise ValueError("thừa cột")
            o = convert(db, k, {key: v for key, v in zip(keys, row) if key in valid})
            key = postkey(o["facebook"]) if k == "posts" and o.get("facebook") else None
            if key in links:
                if o.get("id", links[key]) != links[key]:
                    raise ValueError("ID Facebook đã có")
                o["id"] = links[key]
            if not o.get("id"):
                if delete:
                    raise ValueError("cần id")
                if k == "posts" and key:
                    o["id"] = "fb-" + hashlib.sha256(key.encode()).hexdigest()[:16]
                elif k == "matches":
                    o["id"] = (
                        "m-"
                        + hashlib.sha256(
                            str(
                                [o.get(i) for i in ["date", "a", "b", "event", "round"]]
                            ).encode()
                        ).hexdigest()[:16]
                    )
                else:
                    raise ValueError("cần id")
            old = index.get(o["id"])
            if delete:
                if not old:
                    raise ValueError("không có ID")
                items.remove(old)
                index.pop(o["id"])
                stats["deleted"] += 1
                continue
            merged = {**(old or {}), **o}
            if old == merged:
                stats["duplicates"] += 1
                continue
            if old and not update:
                raise ValueError("ID trùng, cần --update hoặc id riêng")
            sample = {**db, k: [merged]}
            if k in ("matches", "posts", "events", "teams", "players"):
                sample.update(videos=[], history=[])
            if k in ("matches", "events", "teams", "players"):
                sample["posts"] = []
            if k in ("events", "teams", "players"):
                sample["matches"] = []
            if k in ("teams", "players"):
                sample["events"] = []
            validate(sample)
            if old:
                old.update(o)
                stats["updated"] += 1
            else:
                items.append(o)
                index[o["id"]] = o
                stats["new"] += 1
            if key:
                links[key] = o["id"]
        except Exception as exc:
            stats["errors"] += 1
            print("Lỗi dòng", n, exc)
    validate(db)
    print(stats)
    return stats


if __name__ == "__main__":
    a = argparse.ArgumentParser()
    a.add_argument("kind", choices=collections)
    a.add_argument("file", type=Path)
    a.add_argument("--sheet")
    for opt in ["update", "apply", "delete"]:
        a.add_argument("--" + opt, action="store_true")
    args = a.parse_args()
    src = Path("data/site.json")
    db = json.loads(src.read_text(encoding="utf8"))
    report = run(db, args.kind, read(args.file, args.sheet), args.update, args.delete)
    if report["errors"]:
        raise SystemExit("Dừng nhập. Chưa ghi dữ liệu.")
    content = json.dumps(db, ensure_ascii=False, indent=2, allow_nan=False) + "\n"
    build(db, Path("preview/Tecmo_Soccer"))
    if args.apply:
        backup = Path(datetime.now().strftime("site-%Y%m%d-%H%M%S-%f.bak"))
        backup.write_bytes(src.read_bytes())
        tmp = Path("data/new.local.json")
        tmp.write_text(content, encoding="utf8")
        tmp.replace(src)
        build()
        print("Bản sao lưu:", backup)
    else:
        print("Bản xem trước trong preview/Tecmo_Soccer. Thêm --apply để lưu.")
