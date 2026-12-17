import unittest, json, tempfile
from pathlib import Path
from manage import run, read, validate


class Test(unittest.TestCase):
    def setUp(self):
        self.d = json.loads(Path("data/site.json").read_text())
        self.d.update(
            players=[
                dict(id="a", name="Một", aliases=["Player 1"]),
                dict(id="b", name="Hai"),
            ],
            events=[],
            matches=[],
            posts=[],
            videos=[],
            history=[],
        )

    def test_excel(self):
        from openpyxl import Workbook

        with tempfile.TemporaryDirectory() as tmp:
            w = Workbook()
            w.active.append(["Ngày", "Game thủ 1", "Game thủ 2", "Tỷ số"])
            w.active.append(["01/02/2020", "Player 1", "hai", "2-1"])
            w.active.append(["02/02/2020", "Mot", "hai", None])
            path = Path(tmp) / "test.xlsx"
            w.save(path)
            self.assertEqual(run(self.d, "matches", read(path))["new"], 2)
            self.assertEqual(run(self.d, "matches", read(path))["duplicates"], 2)
            self.assertEqual(self.d["matches"][0]["date"], "2020-02-01")
            self.assertNotIn("x", self.d["matches"][1])

    def test_score(self):
        s = run(
            self.d,
            "matches",
            iter(
                [
                    ["a", "b", "x", "y", "date"],
                    ["a", "b", -1, 2, "2020-01-01"],
                    ["a", "b", 0, None, "2020-01-01"],
                ]
            ),
        )
        self.assertEqual(s["errors"], 2)

    def test_post(self):
        url = "https://www.facebook.com/groups/example/posts/123/"
        lines = [
            ["Ngày đăng", "Tóm tắt", "Link"],
            ["2020-01-01", "A", url],
            ["2020-01-01", "B", url + "?ref=abc"],
        ]
        s = run(self.d, "posts", iter(lines), True)
        self.assertEqual((s["new"], s["updated"]), (1, 1))
        self.d["posts"][0]["facebook"] = "javascript:alert()"
        with self.assertRaises(ValueError):
            validate(self.d)
