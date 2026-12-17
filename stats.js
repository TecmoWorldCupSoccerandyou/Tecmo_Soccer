export const goals = (m) => m.x + m.y,
  margin = (m) => Math.abs(m.x - m.y);
export const sum = (ms, f) => ms.reduce((a, m) => a + f(m), 0);
export const rate = (x, n) => (n ? +(x / n).toFixed(2) : 0);
export const pct = (x, n) => rate(x * 100, n) + "%";
export const has = (m, id) => m.a === id || m.b === id;
export function rows(db, ms, rules = {}, participants = []) {
  const [win, draw, loss] = rules.points || [3, 1, 0];
  const map = new Map(
    db.players.map((p) => [
      p.id,
      {
        ...p,
        n: 0,
        w: 0,
        d: 0,
        l: 0,
        g: 0,
        c: 0,
        gd: 0,
        pts: 0,
        elo: db.elo,
        peak: db.elo,
        line: [],
        form: [],
        run: 0,
        clean: 0,
        safe: 0,
        best: 0,
        shut: 0,
        unbeaten: 0,
      },
    ]),
  );
  for (const m of ms) {
    const a = map.get(m.a),
      b = map.get(m.b);
    const delta =
      db.k *
      ((m.x === m.y ? 0.5 : +(m.x > m.y)) -
        1 / (1 + 10 ** ((b.elo - a.elo) / 400)));
    for (const [p, x, y, k] of [
      [a, m.x, m.y, delta],
      [b, m.y, m.x, -delta],
    ]) {
      p.n++;
      p.g += x;
      p.c += y;
      p.gd += x - y;
      p.elo += k;
      p.peak = Math.max(p.peak, p.elo);
      p.line.push([m.date, p.elo, m.id]);
      p[x > y ? "w" : x === y ? "d" : "l"]++;
      p.form.push(x > y ? "T" : x === y ? "H" : "B");
      p.pts += x > y ? win : x === y ? draw : loss;
      p.best = Math.max(p.best, (p.run = x > y ? p.run + 1 : 0));
      p.shut = Math.max(p.shut, (p.clean = y === 0 ? p.clean + 1 : 0));
      p.unbeaten = Math.max(p.unbeaten, (p.safe = x >= y ? p.safe + 1 : 0));
    }
  }
  const list = [...map.values()].filter(
    (p) => p.n || participants.includes(p.id),
  );
  for (const p of list) {
    p.avg = rate(p.g, p.n);
    p.def = rate(p.c, p.n);
    p.percent = rate(100 * p.w, p.n);
    p.cups = db.events.filter(
      (e) => [e.champion,e.otherChampion].includes(p.id) && ms.some((m) => m.event === e.id),
    ).length;
  }
  const keys = rules.order || ["pts", "gd", "h2h"];
  function rank(group, i) {
    if (group.length < 2 || i === keys.length) return group;
    const key = keys[i],
      buckets = new Map();
    for (const p of group) {
      let value = p[key];
      if (key === "h2h")
        value = sum(
          ms.filter(
            (m) => has(m, p.id) && group.some((q) => q !== p && has(m, q.id)),
          ),
          (m) =>
            m.x === m.y ? draw : m.x > m.y === (m.a === p.id) ? win : loss,
        );
      if (!buckets.has(value)) buckets.set(value, []);
      buckets.get(value).push(p);
    }
    return [...buckets.keys()]
      .sort((a, b) => b - a)
      .flatMap((k) => rank(buckets.get(k), i + 1));
  }
  return rank(list, 0);
}
