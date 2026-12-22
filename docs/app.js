import { rows, goals, margin, has, sum, rate, pct } from "./stats.js";
const db = await fetch("data.json?v=league-rounds-2024-2", { cache: "no-cache" }).then((r) => r.json());
const { players: P, events: E, posts: A, videos: V, matches: M } = db;
const byDate = (a, b) => a.date.localeCompare(b.date);
M.sort(byDate);
for (const a of [A, V, db.history]) a.sort((x, y) => byDate(y, x));
const done = M.filter((m) => m.x != null),
  upcoming = M.filter((m) => m.x == null);
const all = rows(db, done);
const [page, id] = location.pathname
  .slice(new URL(document.baseURI).pathname.length)
  .split("/");
const q = new URLSearchParams(location.search),
  $ = (s) => document.querySelector(s);
const esc = (v) =>
  String(v ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
const norm = (s) =>
  String(s)
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replaceAll("đ", "d");
const find = (a, i) => a.find((o) => o.id === i) || {};
const name = (i) => esc(find(P, i).name);
const date = (s) => s?.split("-").reverse().join("/") || "";
const event = (i) =>
  [find(E, i).name, find(E,i).name?.includes(find(E,i).season) ? "" : find(E,i).season].filter(Boolean).join(" ");
const link = (i) => `<a href="game-thu/${i}/">${name(i)}</a>`;
const eventLink = (i) =>
  i ? `<a href="giai-dau/${i}/">${esc(event(i))}</a>` : "";
const ext = (u, t, c = "") =>
  u
    ? `<a class="${c}" target="_blank" rel="noopener noreferrer" href="${esc(u)}">${t}</a>`
    : "";
const img = (o) =>
  o.image
    ? `<img class="poster" loading="lazy" src="${esc(o.image)}" alt="">`
    : "";
const paths = {
  search: "M17 17l5 5 M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0",
  chart: "M4 20V11h3v9zM11 20V4h3v16zM18 20V8h3v12z",
  cup: "M6 3h12v5q0 7-6 7T6 8zM6 5H2q0 7 5 7M18 5h4q0 7-5 7M12 15v5M7 21h10",
  users:
    "M14 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0M2 21q0-7 8-7t8 7M17 5q6 3 0 6M19 15q4 1 4 6",
  ball: "M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 7l5 4-2 5H9l-2-5zM12 7V2M7 11L3 9M17 11l4-2M9 16l-3 4M15 16l3 4",
  field:
    "M2 5h20v14H2zM12 5v14M15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0M2 9h3v6H2M22 9h-3v6h3",
  news: "M4 3h16v18H4zM8 7h8M8 11h8M8 15h5",
  vs: "M3 7h17l-4-4M21 17H4l4 4",
  menu: "M2 5h20M2 12h20M2 19h20",
};
const icon = (k) =>
  `<svg aria-hidden="true" viewBox="0 0 24 24"><path d="${paths[k]}" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round"/></svg>`;
const nav = {
  "": "Trang chủ",
  "tin-tuc": "Tin tức",
  "giai-dau": "Giải đấu",
  "game-thu": "Game thủ",
  "doi-dau": "Đối đầu",
  "thong-ke": "Thống kê",
  "khoanh-khac-an-tuong": "Trận đấu và Khoảnh khắc",
  "tecmo-va-khoa-hoc": "Tecmo và khoa học",
  "goc-hai-huoc-va-an-tuong": "Góc Hài hước",
  video: "Video",
  "lich-su": "Biên niên sử",
  "gioi-thieu": "Giới thiệu",
};
const brand = `<a class="brand" href="./"><img width="48" src="assets/logo.svg" alt=""><span>TECMO <b>VIETNAM</b><small>${esc(db.name)}</small></span></a>`;
$("header").innerHTML =
  `<div class="wrap top">${brand}<form action="tim-kiem/" class="search"><input aria-label="Tìm kiếm" name="q" placeholder="Tìm game thủ, giải đấu, bài viết..." value="${esc(q.get("q"))}"><button aria-label="Tìm">${icon("search")}</button></form>${$("#ket-noi") ? "" : `<div style="display:grid;gap:5px;padding-block:8px">${ext(db.facebook, '<b aria-hidden="true">f</b>Nhóm Facebook', "fb")}${ext(db.youtube, '<b style="background:#c00;font:15px/27px Arial" aria-hidden="true">▶</b>Kênh YouTube', "fb")}</div>`}<button id="menu" aria-expanded="false" aria-label="Menu">${icon("menu")}</button></div><nav><div class="wrap">${Object.entries(
    nav,
  )
    .map(
      ([p, t]) =>
        `<a href="${p ? p + "/" : "./"}" class="${page === p ? "active" : ""}">${t}</a>`,
    )
    .join("")}</div></nav>`;
const socialLinks = $("#ket-noi");
if (socialLinks) {
  socialLinks.classList.remove("wrap");
  $("#menu").before(socialLinks);
}
$("#menu").onclick = (e) =>
  e.currentTarget.setAttribute(
    "aria-expanded",
    $("nav").classList.toggle("open"),
  );
$("footer").innerHTML =
  `<div class="wrap top">${brand} Đam mê – Chiến thuật – Lịch sử <a href="gioi-thieu/">Liên hệ & chính sách</a></div>`;
const empty = (s = "dữ liệu") => `<p class="empty">Chưa có ${s}.</p>`;
const section = (title, body, more = "", label = "Xem tất cả") =>
  `<section><div class="heading"><h2>${title}</h2>${more ? `<a href="${more}">${label} →</a>` : ""}</div>${body || empty()}</section>`;
const options = (values, selected) =>
  values
    .map((v) => {
      const [i, t] = Array.isArray(v) ? v : [v, v];
      return `<option value="${esc(i)}" ${i === selected ? "selected" : ""}>${esc(t)}</option>`;
    })
    .join("");
const choices = P.map((o) => [o.id, o.name]);
const selector = (key, label, values, selected = "", optional = true) =>
  `<label>${label}<select name="${key}">${optional ? '<option value="">Tất cả</option>' : ""}${options(values, selected)}</select></label>`;
const versus = () =>
  `<div class="pair">${selector("a", "Game thủ 1", choices, q.get("a") || P[0]?.id, false)}<i>VS</i>${selector("b", "Game thủ 2", choices, q.get("b") || P[1]?.id, false)}</div>`;
const metrics = (items) =>
  `<div class="metrics">${items.map(([v, t, k]) => `<div>${k ? icon(k) : ""}<span><strong>${v}</strong>${t}</span></div>`).join("")}</div>`;
const overview = (ms) =>
  metrics([
    [ms.length, "Trận đấu", "field"],
    [sum(ms, goals), "Bàn thắng", "ball"],
    [P.length, "Game thủ", "users"],
    [db.chronicle.reduce((count, group) => count + group.events.length, 0) + E.filter(e => e.inProgress && !db.chronicle.some(group => group.events.some(entry => norm(entry.name) === norm(e.name)))).length, "Giải đấu", "cup"],
    [ms.length ? rate(sum(ms, goals), ms.length) : "—", "Bàn / trận", "chart"],
    [A.length, "Bài viết", "news"],
  ]);
const colors = [
  "#e62a39",
  "#2369ed",
  "#099f74",
  "#823dd4",
  "#f29019",
  "#139bbf",
  "#e53988",
  "#384461",
  "#008590",
];
function avatar(i) {
  const p = find(P, i);
  return p.image
    ? `<img class="avatar" src="${esc(p.image)}" alt="">`
    : `<svg class="avatar" viewBox="0 0 44 44" style="color:${colors[P.indexOf(p) % 9]}"><path fill="currentColor" d="M14 4h5v3h6V4h6v3h6v4h4v11h-8v18H11V22H3V11h4V7h7Z"/><path fill="#0002" d="M11 16h4v21h14V16h4v24H11Z"/><path fill="white" d="M3 17h8v3H3zM33 17h8v3h-8zM15 4h4v4h6V4h4v5h-4v3h-6V9h-4zM20 18h4v3h3v3h-3v3h-4v-3h-3v-3h3z"/></svg>`;
}
const roster = (ps) =>
  ps.length
    ? `<div class="grid">${ps.map((p) => `<a class="player" href="game-thu/${p.id}/">${avatar(p.id)}${esc(p.name)}</a>`).join("")}</div>`
    : empty("game thủ");
function table(head, data) {
  const videoClass = head.at(-1) === "Video" ? ' class="profile-video-table"' : "";
  return data.length
    ? `<div class="scroll"><table${videoClass}><thead><tr>${head.map((h) => `<th><button>${h} ↕</button></th>`).join("")}</tr></thead><tbody>${data.map((row) => `<tr>${row.map((v) => `<td>${v}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`
    : empty();
}
document.addEventListener("click", (e) => {
  const th = e.target.closest("table:not(.player-results) th");
  if (th) {
    const body = th.closest("table").tBodies[0],
      value = (r) => r.cells[th.cellIndex].textContent;
    th.dirSort = -(th.dirSort || 1);
    body.append(
      ...[...body.rows].sort(
        (a, b) =>
          th.dirSort *
          ([value(a), value(b)].every((v) => !isNaN(v))
            ? value(a) - value(b)
            : value(a).localeCompare(value(b), "vi", { numeric: true })),
      ),
    );
  }
  if (e.target.id === "more") {
    limit += 12;
    render();
  }
});
const standings = (ps) =>
  table(
    [
      "#",
      "Game thủ",
      "Trận",
      "Thắng",
      "Hòa",
      "Thua",
      "BT",
      "BB",
      "HS",
      "Điểm",
      "5 trận cuối",
    ],
    ps.map((p, i) => [
      i + 1,
      link(p.id),
      p.n,
      p.w,
      p.d,
      p.l,
      p.g,
      p.c,
      p.gd,
      p.pts,
      p.form.slice(-5).join(" "),
    ]),
  );
const score = (m) =>
  `${link(m.a)} <b>${m.x == null ? "–" : m.x + " : " + m.y}</b> ${link(m.b)}`;
function inLeagueRoundOrder(matches) {
  const ordered = [...matches];
  for (const event of ["mini-league-2026", "league-2-2024"]) {
    const slots = [];
    const rounds = [];
    matches.forEach((match, index) => {
      if (match.event === event && /^(?:[AC]|Round )\d+$/.test(match.round)) {
        slots.push(index);
        rounds.push(match);
      }
    });
    const number = match => Number(match.round.match(/\d+$/)[0]);
    rounds.sort((a, b) => number(a) - number(b));
    slots.forEach((slot, i) => { ordered[slot] = rounds[i]; });
  }
  return ordered;
}
const matches = (ms) =>
  ms.length
    ? table(
        ["Ngày / năm", "Giải", "Vòng", "Trận đấu", "Đội bóng", "Video"],
        inLeagueRoundOrder(ms).flatMap((m) => [[
          date(m.date),
          eventLink(m.event),
          esc(m.round),
          score(m),
          m.youtubeTitle ? esc(m.youtubeTitle) : [m.teamA, m.teamB]
            .filter(Boolean)
            .map((t) => esc(find(db.teams, t).name))
            .join(" – "),
          ext(m.youtube || V.find((v) => v.match === m.id)?.youtube, "▶ Xem") || (m.videoUnavailable ? "Không có clip" : ""),
        ], ...(m.extraVideos || []).map((v) => [
          date(m.date), eventLink(m.event), esc(m.round), esc(v.label),
          esc(v.title), ext(v.youtube, "▶ Xem"),
        ])]),
      )
    : empty("trận đấu");
function facebookButton(url) {
  return ext(url, "Đọc bài viết gốc trên Facebook ↗", "btn");
}
function cards(posts) {
  return (
    posts
      .map(
        (p) =>
          `<article>${img(p)}<small>${date(p.date)} · ${esc(p.author)}${hideTopics ? "" : " · " + esc(p.category)}</small><h3><a href="tin-tuc/${p.id}/">${esc(p.title)}</a></h3><p>${esc(p.summary)}</p>${facebookButton(p.facebook)}</article>`,
      )
      .join("") || empty("bài viết")
  );
}
function video(v) {
  const u = new URL(v.youtube),
    key = u.searchParams.get("v") || u.pathname.split("/").pop();
  const time = u.searchParams.get("t") || u.searchParams.get("start") || "0";
  const seconds =
    Number(time) ||
    [...time.matchAll(/(\d+)([hms])/g)].reduce(
      (s, m) => s + Number(m[1]) * { h: 3600, m: 60, s: 1 }[m[2]],
      0,
    );
  return `<article><h3>${ext(v.youtube, esc(v.title))}</h3>${v.match ? score(find(M, v.match)) : ""} ${date(v.date)} ${v.post ? ext(find(A, v.post).facebook, "Bình luận") : ""}${/^[\w-]{11}$/.test(key) ? `<iframe loading="lazy" title="Video trận đấu" allowfullscreen src="https://www.youtube-nocookie.com/embed/${key}?start=${seconds}"></iframe>` : ""}</article>`;
}
const videos = (vs) => vs.map(video).join("") || empty("video");
const related = (o, i) =>
  o.players?.includes(i) || (o.match && has(find(M, o.match), i));
const tournament = (o) => o.event || find(M, o.match).event;
function chronicleSeason(name) {
  return name.replace(/\s*(?:\((?:Miền núi|Núi rừng|Đồng bằng)\)| (?:núi|đồng))$/iu, "").trim();
}

function latestChronicleEvents(events) {
  const seasons = [];
  for (const event of events) {
    const last = seasons.at(-1);
    if (last && chronicleSeason(last[0].name) === chronicleSeason(event.name) && last[0].period === event.period) last.push(event);
    else seasons.push([event]);
  }
  return seasons.reverse().flat();
}

const chronicleGroups = [...db.chronicle].reverse().map(group => ({
  ...group,
  title: group.title.replace(/(15|30|45)p?\/hiệp/, "$1 phút/hiệp"),
  events: latestChronicleEvents(group.events),
}));

function chronicleEventId(e) {
  const season = chronicleSeason(e.name);
  const aliases = {
    "U23 Asian": "u23-asian-2026",
    "Knock out Champion Leauge 2026": "cpl-ko-2026",
    "World Cup 2026": "wc-2026",
    "Intercontinental One night Cup": "intercontinental-one-night-cup-2026",
  };
  return aliases[season] || E.find(event => norm(event.name) === norm(season))?.id;
}

function chronicleLink(e, playerId = "") {
  const id = chronicleEventId(e);
  const href = id ? "giai-dau/" + id + "/" : "giai-dau/?archive=" + encodeURIComponent(e.name);
  const filter = playerId ? (id ? "?" : "&") + "player=" + encodeURIComponent(playerId) : "";
  return `<a href="${esc(href + filter)}"${playerId ? ' style="color:var(--blue);text-decoration:underline"' : ""}>${esc(e.name)}</a>`;
}

function chronicleArticle(e, linked = true) {
  const podium = [["Vô địch", e.champion], ["Á quân", e.runner], ["Hạng ba", e.third]]
            .map(([rank, player]) => `<li>${rank}: ${player ? esc(player) : "Chưa ghi nhận"}</li>`).join("");
          return `<article class="timeline"><b>${esc(e.period)}</b><h3>${linked ? chronicleLink(e) : esc(e.name)}</h3>
            <p><strong>Thể thức</strong> · ${esc(e.format)}</p><ul>${podium}</ul>
            ${e.moment ? "<h4>Khoảnh khắc đáng nhớ</h4>" + e.moment.split(/\n+/).map(line => `<p>${esc(line)}</p>`).join("") : ""}</article>`;
}

function tournamentHonours() {
  const rank = value => {
    if (!value) return "—";
    const key = norm(value).replace(/^mr\s+/, "");
    const player = P.find(p => [p.name, ...(p.aliases || [])].some(n => norm(n) === key));
    return player ? link(player.id) : esc(value);
  };
  const tables = chronicleGroups.map(group =>
    `<h3>${esc(group.title)}</h3><div class="scroll"><table><thead><tr><th>Thời gian</th><th>Giải đấu</th><th>Thể thức giải đấu</th><th>Hạng 1</th><th>Hạng 2</th><th>Hạng 3</th></tr></thead><tbody>${group.events.map(e =>
      `<tr><td>${esc(e.period)}</td><th scope="row">${chronicleLink(e)}</th><td>${esc(e.format || "—")}</td><td>${rank(e.champion)}</td><td>${rank(e.runner)}</td><td>${rank(e.third)}</td></tr>`
    ).join("")}</tbody></table></div>`
  ).join("");
  return `<section id="bang-vang"><div class="heading"><h2>Bảng vàng xếp hạng các game thủ</h2></div>${tables}<p>— Chưa ghi nhận thứ hạng trong Biên niên sử.</p></section>`;
}

function recentChampions() {
  return chronicleGroups.flatMap(group => group.events).filter(e => e.champion).slice(0, 5).map(e => {
    const season = chronicleSeason(e.name);
    const tournament = E.find(t => t.name === season || t.name === season + " " + t.season);
    const player = P.find(p => [p.name, ...(p.aliases || [])].some(n => norm(n) === norm(e.champion)));
    const label = tournament ? `<a href="giai-dau/${tournament.id}/">${esc(e.name)}</a>` : esc(e.name);
    return `<p>🏆 ${label} · ${player ? link(player.id) : esc(e.champion)}</p>`;
  }).join("");
}

const champions = (es) =>
  es
    .filter((e) => e.champion)
    .map((e) => `<p>🏆 ${eventLink(e.id)} · ${e.otherChampion ? "Núi rừng · "+link(e.champion)+" / Đồng bằng · "+link(e.otherChampion) : link(e.champion)}</p>`)
    .join("");
function home() {
  const featuredUrl = "https://www.facebook.com/groups/1146202939688745/permalink/1960798728229158/";
  const featuredPost = `<article><small>21/12/2026 · Midori Kobayashi</small><h3>${ext(featuredUrl, "Địa lý, Lịch sử và dòng chảy không bao giờ ngừng nghỉ")}</h3>${facebookButton(featuredUrl)}</article>`;
  const live = [...E].reverse().find((e) => e.type==="Tecmo League" && !e.champion && done.some((m) => m.event === e.id));
  return `<div class="hero"><div class="kicker">★ &nbsp; CỘNG ĐỒNG TECMO VIỆT NAM</div><h1>TECMO WORLD CUP<br>SOCCER <em>&amp; YOU</em></h1><p>Đam mê – Chiến thuật – Lịch sử</p><div class="actions"><a class="btn gold" href="thong-ke/">${icon("chart")}Trung tâm thống kê</a><a class="btn glass" href="doi-dau/">${icon("vs")}Tra cứu đối đầu</a></div></div>${overview(done)}
 <div class="columns"><div>${section("Game thủ Tecmo", roster(P), "game-thu/", "Xem hồ sơ")}${section("Tin nổi bật", featuredPost + cards(A.slice(0, 2)), "tin-tuc/")}${section("Bài viết gần đây", cards(A.slice(2, 6)))}${section("Kết quả gần nhất", matches(done.slice(-5).reverse()))}${upcoming.length ? section("Lịch thi đấu", matches(upcoming.slice(0, 5))) : ""}${section("Video nổi bật", videos(V.slice(0, 1)), "video/")}</div>
 <div>${section("Tra cứu đối đầu", `<form action="doi-dau/">${versus()}<button class="btn wide">So sánh ngay →</button></form>`)}${
   live
     ? section(
         eventLink(live.id),
         standings(
           rows(
             db,
             done.filter((m) => m.event === live.id),
             live,
           ),
         ),
       )
     : ""
 }${section("Nhà vô địch", recentChampions() || empty("nhà vô địch"))}${section("Kỷ lục Tecmo", records(done))}</div></div>`;
}
const byDateSafe = (a, b) => (a.date || "").localeCompare(b.date || "");
function records(ms) {
  if (!ms.length) return empty("kỷ lục");
  const ps = rows(db, ms);
  function best(a, f, title, format) {
    const max = Math.max(...a.map(f));
    return max
      ? `<p>${title} · <b>${max}</b><br>${a
          .filter((x) => f(x) === max)
          .slice(0, 3)
          .map(format)
          .join(", ")}</p>`
      : "";
  }
  return (
    best(ms, goals, "Nhiều bàn nhất", score) +
    best(ms, margin, "Cách biệt lớn nhất", score) +
    Object.entries({
      g: "Ghi bàn",
      w: "Chiến thắng",
      best: "Chuỗi thắng",
      unbeaten: "Bất bại",
      shut: "Giữ sạch lưới",
    })
      .map(([k, t]) =>
        best(
          ps,
          (p) => p[k],
          t,
          (p) => link(p.id),
        ),
      )
      .join("")
  );
}
function group(ms, f) {
  const g = new Map();
  for (const m of ms) {
    const k = f(m);
    if (!g.has(k)) g.set(k, []);
    g.get(k).push(m);
  }
  return [...g].sort(([a], [b]) =>
    String(a).localeCompare(String(b), "vi", { numeric: true }),
  );
}
function bars(data) {
  const max = Math.max(1, ...data.map((a) => a[1]));
  return data
    .map(
      ([label, n]) =>
        `<div class="bar" tabindex="0" title="${pct(
          n,
          sum(data, (x) => x[1]),
        )}"><span>${esc(label)}</span><div><b style="width:${(100 * n) / max}%"></b></div>${n}</div>`,
    )
    .join("");
}
function chart(ps) {
  if (!ps.length) return empty("dữ liệu biểu đồ");
  const axes = [
    "Thắng",
    "Bất bại",
    "Ghi bàn",
    "Giữ sạch lưới",
    "Hiệu số dương",
  ];
  const xy = (j, v) => [
    300 + 175 * v * Math.sin(j * Math.PI * 0.4),
    200 - 140 * v * Math.cos(j * Math.PI * 0.4),
  ];
  const legend = ps
    .map((p, i) => `<b style="color:${colors[i % 9]}">● ${esc(p.name)}</b>`)
    .join(" &nbsp; ");
  const grid = [0.25, 0.5, 0.75, 1]
        .map(
          (v) =>
            `<polygon fill="none" stroke="#cdd9e7" points="${axes.map((_, i) => xy(i, v)).join(" ")}"/>`,
        )
        .join("") +
      axes
        .map(
          (t, i) =>
            `<text x="${xy(i, 1.31)[0]}" y="${xy(i, 1.31)[1] + 5}" text-anchor="middle">${t}</text>`,
        )
        .join("");
  return (
    legend +
    `<svg class="plot" viewBox="0 0 600 380">${grid}${ps
      .map((p, i) => {
        const color = colors[i % 9];
        const points = [p.w, p.w + p.d, p.g, p.shut, Math.max(0, p.gd)].map((v, j) => [
              ...xy(
                j,
                v /
                  Math.max(
                    1,
                    j === 2
                      ? Math.max(...ps.map((o) => o.g))
                      : j === 4
                        ? Math.max(...ps.map((o) => o.gd))
                        : p.n,
                  ),
              ),
              axes[j] + " " + v,
            ]);
        return `<polygon stroke="${color}" stroke-width="2" fill="${color}22" points="${points.map(([x, y]) => [x, y]).join(" ")}"/>${points.map(([x, y, t]) => `<circle tabindex="0" cx="${x}" cy="${y}" r="4" fill="${color}" data-tip="${esc(p.name + " · " + t)}"><title>${esc(p.name + " · " + t)}</title></circle>`).join("")}`;
      })
      .join("")}</svg><output>Chọn một điểm để xem chi tiết.</output>`
  );
}
for (const type of ["focusin", "pointerover", "click"])
  document.addEventListener(type, (e) => {
    if (e.target.dataset.tip)
      e.target.closest("svg").nextElementSibling.textContent =
        e.target.dataset.tip;
  });
const summary = (ms) =>
  metrics([
    [ms.length, "Trận"],
    [sum(ms, goals), "Bàn"],
    [rate(sum(ms, goals), ms.length), "Bàn / trận"],
  ]);
const outcomeLabels = ["Thắng", "Hòa", "Thua", "Bất bại"];
const outcomeCounts = p => [p.w, p.d, p.l, p.w + p.d];
function playerResults(p) {
  const counts = outcomeCounts(p);
  return `<h3>Kết quả của ${name(p.id)}</h3>
    <div class="scroll"><table class="player-results">
    <thead><tr><th>Kết quả</th><th>Trận</th><th>Tỷ lệ</th></tr></thead>
    <tbody>${outcomeLabels.map((label, i) =>
      `<tr><td>${label}</td><td>${counts[i]}</td><td>${pct(counts[i], p.n)}</td></tr>`
    ).join("")}</tbody></table></div>`;
}
function breakdown(ms, player) {
  if (!ms.length) return empty("kết quả");
  const n = (f) => ms.filter(f).length;
  const ratios = [
    ...(!player ? [
      ["Có thắng thua", (m) => margin(m) > 0],
      ["Hòa", (m) => !margin(m)],
    ] : []),
    ["Hòa 0–0", (m) => !goals(m)],
    ["Từ 3 bàn", (m) => goals(m) >= 3],
    ...[1, 2, 3].map((i) => [
      "Cách biệt " + i + (i === 3 ? "+" : ""),
      (m) => Math.min(3, margin(m)) === i,
    ]),
  ];
  const scores = group(ms, (m) =>
    [Math.max(m.x, m.y), Math.min(m.x, m.y)].join("–"),
  ).sort((a, b) => b[1].length - a[1].length);
  return (
    summary(ms) +
    (player ? playerResults(player) : "") +
    table(
      [player ? "Chi tiết tỷ số" : "Kết quả", "Trận", "Tỷ lệ"],
      ratios.map(([label, test]) => {
        const count = n(test);
        return [label, count, pct(count, ms.length)];
      }),
    ) +
    "<h3>Phân bố bàn thắng</h3>" +
    bars(group(ms, goals).map(([k, v]) => [k + " bàn", v.length])) +
    "<h3>Tần suất tỷ số · đội nhiều bàn trước</h3>" +
    scores
      .map(
        ([k, v]) =>
          `<button class="heat" title="${pct(v.length, ms.length)}" style="background:rgba(28,122,245,${0.06 + (0.42 * v.length) / scores[0][1].length})">${k} · ${v.length} trận</button>`,
      )
      .join("")
  );
}
function statistics(ms, f) {
  const filteredCompetitions = [f.event, f.year, f.month, f.from, f.to, f.type, f.season, f.round].some(Boolean);
  const results = rows(db, ms);
  const ps = results.filter((p) => p.n >= Number(f.min || 1));
  const periods = [
    ["Năm", (m) => m.date.slice(0, 4)],
    ["Tháng", (m) => m.date.length===4?m.date+" · chưa rõ tháng":m.date.slice(0,7)],
    ["Mùa", (m) => event(m.event)],
    ["Loại giải", (m) => find(E, m.event).type],
  ];
  const refs = group(
    db.references.filter(
      (m) => +m.date.slice(0, 4) >= new Date().getFullYear() - 20,
    ),
    (m) => m.type,
  );
  return (
    section("Tổng quan", breakdown(ms, results.find(p => p.id === f.player))) +
    section(
      "Thành tích game thủ",
      table(
        [
          "Game thủ",
          "Trận",
          "Thắng",
          "Hòa",
          "Thua",
          "Bất bại",
          "% thắng",
          "BT",
          "BT/trận",
          "BB/trận",
          "HS",
          "Cúp",
        ],
        ps.map((p) => [
          link(p.id),
          p.n,
          p.w,
          p.d,
          p.l,
          p.w + p.d,
          p.percent,
          p.g,
          p.avg,
          p.def,
          p.gd,
          filteredCompetitions ? p.cups : profileHonours(find(P, p.id))[0].events.length,
        ]),
      ),
    ) +
    section("Kỷ lục", records(ms)) +
    section(
      "Biến động theo thời gian",
      periods
        .map(([t, key]) =>
          table(
            [t, "Trận", "Bàn", "Bàn/trận", ...(f.player ? outcomeLabels : ["Hòa"])],
            group(ms, key).map(([k, a]) => [
              esc(k || "Khác"),
              a.length,
              sum(a, goals),
              rate(sum(a, goals), a.length),
              ...(f.player
                ? outcomeCounts(find(rows(db, a), f.player))
                : [a.filter((m) => !margin(m)).length]),
            ]),
          ),
        )
        .join(""),
    ) +
    section(
      "World Cup & EURO · 20 năm gần đây",
      refs
        .map(([k, a]) => {
          const similarity = (fn) =>
            1 -
            [...new Set([...a, ...ms].map(fn))].reduce(
              (s, v) =>
                s +
                Math.abs(
                  a.filter((m) => fn(m) === v).length / a.length -
                    ms.filter((m) => fn(m) === v).length / ms.length,
                ),
              0,
            ) /
              2;
          return (
            "<h3>" +
            k +
            "</h3>" +
            [...new Set(a.map((m) => m.source))]
              .map((u) => ext(u, "Nguồn ↗"))
              .join(" ") +
            (ms.length
              ? " · Tương đồng phân bố bàn thắng " + pct(similarity(goals), 1)
              : "") +
            breakdown(a)
          );
        })
        .join("") || empty("dữ liệu có nguồn kiểm chứng"),
    )
  );
}
function duel(ms, f) {
  if (f.a === f.b)
    return empty("đối đầu với chính mình. Hãy chọn hai game thủ khác nhau");
  const ps = rows(db, ms, {}, [f.a, f.b]),
    [a, b] = [f.a, f.b].map((i) => find(ps, i));
  const n = ms.length;
  const outcomes = {w: "thắng", d: "hòa", l: "thua"};
  const result = q.get("outcome");
  const player = q.get("perspective");
  if (Object.hasOwn(outcomes, result) && [f.a, f.b].includes(player)) {
    const opponent = player === f.a ? f.b : f.a;
    const selected = ms.filter(m => {
      const diff = m.a === player ? m.x - m.y : m.y - m.x;
      return Math.sign(diff) === {w: 1, d: 0, l: -1}[result];
    });
    return section(name(player) + " " + outcomes[result] + " " + name(opponent) + " · " + selected.length + " trận", matches([...selected].reverse()));
  }
  function resultCell(p, key) {
    if (!Object.hasOwn(outcomes, key)) return p[key];
    const params = new URLSearchParams(Object.entries(f).filter(([, value]) => value));
    params.set("perspective", p.id);
    params.set("outcome", key);
    return `<a href="doi-dau/?${esc(params.toString())}" target="_blank" rel="noopener" style="text-decoration:underline">${p[key]} · ${pct(p[key], n)}</a>`;
  }
  return (
    section(
      name(f.a) + " vs " + name(f.b),
      n
        ? summary(ms) +
            bars([
              [a.name, a.w],
              ["Hòa", a.d],
              [b.name, b.w],
            ]) +
            table(
              ["Chỉ số", name(f.a), name(f.b)],
              Object.entries({
                w: "Thắng",
                d: "Hòa",
                l: "Thua",
                g: "Bàn thắng",
                gd: "Hiệu số",
                avg: "Bàn/trận",
                best: "Chuỗi thắng",
              }).map(([k, t]) => [
                t,
                ...[a, b].map(
                  (p) => resultCell(p, k),
                ),
              ]),
            ) +
            chart([a, b]) +
            records(ms)
        : empty("trận đối đầu trong phạm vi đã chọn"),
    ) +
    (n
      ? section("5 trận gần nhất", matches(ms.slice(-5).reverse())) +
        section("Toàn bộ đối đầu", matches([...ms].reverse()))
      : "")
  );
}
function profileHonours(player) {
  const key = value => norm(value || "").trim().replace(/^mr\s+/, "");
  const names = new Set([player.name, ...(player.aliases || [])].map(key));
  const events = latestChronicleEvents(db.chronicle.flatMap(group => group.events));
  return [["Vô địch", "champion"], ["Á quân", "runner"], ["Hạng 3", "third"]].map(([label, field]) => ({
    label,
    events: events.filter(e => e[field] && names.has(key(e[field]))),
  }));
}

function honoursList(groups, playerId) {
  return groups.map(({label, events}, index) => {
    const number = index + 1;
    const items = events.map((e, i) => `<li>${number}.${i + 1} ${chronicleLink(e, playerId)}</li>`).join("");
    return `<h3>${number}. ${label}</h3>${items ? `<ol style="list-style:none;padding-left:1em">${items}</ol>` : "<p>Chưa ghi nhận.</p>"}`;
  }).join("");
}

function profileVideos(ms) {
  const clipRows = [];
  for (const m of inLeagueRoundOrder([...ms].reverse())) {
    if (m.youtube) clipRows.push([eventLink(m.event), score(m), esc(m.youtubeTitle || m.round), ext(m.youtube, "▶ Xem clip")]);
    for (const v of m.extraVideos || []) {
      clipRows.push([eventLink(m.event), score(m), esc(v.title || v.label), ext(v.youtube, "▶ Xem clip")]);
    }
  }
  const other = V.filter(v => related(v, id) && !ms.some(m => m.id === v.match && m.youtube === v.youtube));
  return (clipRows.length ? table(["Giải đấu", "Trận đấu", "Tên clip", "Video"], clipRows) : "") +
    (other.length ? videos(other) : clipRows.length ? "" : empty("video"));
}

function profile() {
  const lastMatchIndex = new Map(done.map((match, index) => [match.event, index]));
  const o = find(P, id),
    honours = profileHonours(o),
    ms = done.filter((m) => has(m, id)),
    p = find(all, id);
  return (
    section(
      avatar(id) + name(id),
      `<p>${[o.aliases?.join(", "), o.bio, o.style].filter(Boolean).map(esc).join(" · ")}</p>` +
        metrics([
          [
            E.filter(
              (e) =>
                e.players?.includes(id) ||
                M.some((m) => m.event === e.id && has(m, id)),
            ).length,
            "Giải đấu",
          ],
          [ms.length, "Trận"],
          [honours[0].events.length, "Vô địch"],
        ]) +
        honoursList(honours, o.id) +
        (p.n
          ? playerResults(p) + standings([p]) +
            `<p>Thắng ${p.percent}% · ${p.avg} bàn/trận · Chuỗi thắng ${p.best} · Chuỗi bất bại dài nhất ${p.unbeaten} trận</p>`
          : "") +
        `<a class="btn" href="doi-dau/?a=${id}&b=${P.find((a) => a.id !== id)?.id}">Tra cứu đối đầu</a>`,
    ) +
    section(
      "Thành tích từng mùa",
      group(ms, (m) => m.event)
        .sort(([a], [b]) => lastMatchIndex.get(b) - lastMatchIndex.get(a))
        .map(
          ([i, a]) =>
            eventLink(i) + standings(rows(db, a).filter((p) => p.id === id)),
        )
        .join(""),
    ) +
    section("Lịch sử thi đấu", matches([...ms].reverse())) +
    section("Bài viết", cards(A.filter((a) => related(a, id)))) +
    section("Video", profileVideos(ms))
  );
}
function league() {
  const player = P.find(p => p.id === q.get("player"));
  if (player) {
    const playerMatches = M.filter(m => m.event === id && has(m, player.id));
    return section(esc(event(id)), `<p><a href="giai-dau/${esc(id)}/">Xem toàn bộ giải</a></p>`) +
      section("Các trận của " + esc(player.name), matches(playerMatches));
  }
  const o = find(E, id),
    ms = M.filter((m) => m.event === id),
    results = ms.filter((m) => m.x != null);
  return (
    section(
      esc(event(id)),
      img(o) +
        `<p>${esc([o.type, o.date, o.end, o.format].filter(Boolean).join(" · "))}</p>${champions([o])}${(o.teams || []).map((i) => esc(find(db.teams, i).name)).join(", ")}` +
        summary(results),
    ) +
    section(
      o.cup || o.otherChampion ? "Thống kê chung · tham khảo" : "Bảng xếp hạng",
      standings(
        rows(db, results, o, [
          ...new Set([...(o.players || []), ...ms.flatMap((m) => [m.a, m.b])]),
        ]),
      ),
    ) +
    section("Lịch và kết quả theo vòng", matches(ms)) +
    (o.cup
      ? section(
          "Vòng loại trực tiếp",
          '<div class="bracket">' +
            group(ms.filter(m=>!/^((vòng )?bảng)/i.test(m.round)), (m) => m.round).sort((a,b)=>ms.indexOf(a[1][0])-ms.indexOf(b[1][0]))
              .map(
                ([r, a]) =>
                  `<div><h3>${esc(r)}</h3>${a.map(m => `<p><span>${score(m)}</span> ${ext(m.youtube || V.find(v => v.match === m.id)?.youtube, "▶ Xem", "match-clip")}</p>`).join("")}</div>`,
              )
              .join("") +
            "</div>",
        )
      : "") +
    section("Kỷ lục", records(results)) +
    section("Bài viết", cards(A.filter((a) => articleGroups(a).some(label => db.articleEvents[label] === id)))) +
    section("Video", videos(V.filter((a) => tournament(a) === id)))
  );
}
const historicRows = page === "khoanh-khac-an-tuong" ? (await import("./historic-matches.js?v=3")).default : [];
function historicMatches() {
  const items = historicRows.map((match, index) => {
    const {year, event, round, first, score, second, moment, clips} = match;
    const videos = clips.map(({title, url}) =>
      `<li><span>${esc(title)}</span> ${ext(url, "▶ Xem", "btn")}</li>`
    ).join("");
    const roundTitle = {CK: "Chung kết", BK2: "Bán kết 2", "Round 7": "Vòng 7", "vòng Tứ kết": "Tứ kết"}[round] || round[0].toUpperCase() + round.slice(1);
    return `<article class="historic-match"><h3>Trận ${index + 1}. ${esc(roundTitle)} ${esc(event)} · ${esc(first)} ${esc(score)} ${esc(second)}</h3>
      <p>Năm ${esc(year)}</p><h4>Khoảnh khắc đáng nhớ</h4><p>${esc(moment)}</p>
      <p>${ext(match.facebook, match.facebookLabel || "Đọc bài trên Facebook", "btn")}</p><ul aria-label="Clip YouTube">${videos}</ul></article>`;
  }).join("");
  return section("1. Những trận cầu lịch sử", `<style>
    .historic-match{overflow-wrap:anywhere;padding-block:1rem}
    .historic-match + .historic-match{border-top:3px solid #448cba}
    .historic-match ul{list-style:none;padding:0}
    .historic-match li{display:flex;align-items:center;gap:1rem;justify-content:space-between;margin:.5rem 0}
    .historic-match li .btn{flex:none}
  </style>${items}`);
}
const channels = {"khoanh-khac-an-tuong": "featured", "tecmo-va-khoa-hoc": "science", "goc-hai-huoc-va-an-tuong": "humor"};
const news = page === "tin-tuc" || Object.hasOwn(channels, page),
  stats = page === "thong-ke",
  h2h = page === "doi-dau",
  vid = page === "video";
const list = (a, key) => [...new Set(a.map(key).filter(Boolean))].sort();
const articleGroups = p => p.articleGroups || [];
const groupNames = posts => [...new Set(posts.flatMap(articleGroups))];
const groupLinks = p => articleGroups(p).map(label => {
  const target = db.articleEvents[label];
  return target ? `<a href="giai-dau/${target}/">${esc(label)}</a>` : esc(label);
}).join(" · ");
const archive = news && channels[page] ? A.filter(p => p[channels[page]]) : A;
const hideTopics = ["tin-tuc", "tecmo-va-khoa-hoc", "khoanh-khac-an-tuong"].includes(page);
function topics(){
 return '<p>Chọn chuyên mục để lọc bài. Một số bài gốc yêu cầu tham gia nhóm Facebook.</p><div class="topics">'+
 ["",...list(archive,p=>p.category)].map(c=>`<button type="button" data-topic="${esc(c)}">${esc(c||"Tất cả")} <b>${archive.filter(p=>!c||p.category===c).length}</b></button>`).join("")+"</div>"
}
function filters() {
  const source = news ? archive : vid ? V : M;
  return `<form id="filters">${h2h ? versus() : stats ? "" : '<label>Từ khóa<input type="search" name="text" placeholder="Nhập để tìm…"></label>'}
 ${!h2h ? selector("player", "Game thủ", choices) : ""}
 ${selector(
   "event",
   "Giải đấu",
   news ? groupNames(archive).sort((a,b) => a.localeCompare(b,"vi")) : E.map((e) => [e.id, event(e.id)]),
 )}
 ${selector("year", "Năm", list(source, (o) => o.date.slice(0, 4)).reverse())}
 ${
   news
     ? selector(
         "month",
         "Tháng",
         list(archive, (o) => o.date.slice(5, 7)),
       ) +
       selector(
         "author",
         "Tác giả",
         list(archive, (o) => o.author),
       ) +
       (hideTopics ? "" : selector(
         "category",
         "Chuyên mục",
         list(archive, (o) => o.category),
       )) +
       selector(
         "sort",
         "Sắp xếp",
         [
           ["new", "Mới nhất"],
           ["old", "Cũ nhất"],
         ],
         "new",
         false,
       )
     : ""
 }
 ${
   vid
     ? selector(
         "round",
         "Vòng",
         list(V, (v) => v.round || find(M, v.match).round),
       )
     : ""
 }
 ${
   stats || h2h
     ? selector(
         "season",
         "Mùa",
         list(E, (e) => e.season),
       ) +
       selector(
         "type",
         "Loại giải",
         list(E, (e) => e.type),
       ) +
       '<label>Từ ngày<input type="date" name="from"></label><label>Đến ngày<input type="date" name="to"></label>'
     : ""
 }
 ${stats ? '<label>Số trận tối thiểu<input type="number" name="min" min="1" value="1"></label>' : ""}
 <button type="reset">Đặt lại</button></form>`;
}
let limit = 12;
function render() {
  const form = $("#filters"),
    data = new FormData(form),
    f = Object.fromEntries(data);
  document.querySelectorAll("[data-topic]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.topic===f.category)));
  let source = (news ? archive : vid ? V : done).filter((o) => {
    const i = tournament(o),
      e = find(E, i);
    return (
      (!f.text ||
        norm([o.title, o.summary, o.body, o.tags, o.author]).includes(
          norm(f.text),
        )) &&
      (!f.event || (news ? articleGroups(o).includes(f.event) : i === f.event)) &&
      (!f.player || (stats ? has(o, f.player) : related(o, f.player))) &&
      (!h2h || (has(o, f.a) && has(o, f.b))) &&
      (!f.year || o.date.startsWith(f.year)) &&
      (!f.month || o.date.slice(5, 7) === f.month) &&
      (!f.from || o.date.length===10 && o.date >= f.from) &&
      (!f.to || o.date.length===10 && o.date <= f.to) &&
      (!f.type || e.type === f.type) &&
      (!f.season || String(e.season) === f.season) &&
      (!f.author || o.author === f.author) &&
      (!f.category || o.category === f.category) &&
      (!f.round || String(o.round || find(M, o.match).round) === f.round)
    );
  });
  if (f.sort === "old") source.reverse();
  $("#result").innerHTML = stats
    ? statistics(source, f)
    : h2h
      ? duel(source, f)
      : section(
          source.length + " " + (vid ? "video" : "bài viết"),
          (vid ? videos : cards)(source.slice(0, limit)) +
            (source.length > limit
              ? '<button id="more" class="btn">Tải thêm</button>'
              : ""),
        );
}
function content() {
  if (!page) return home();
  if (id && news) {
    const p = find(A, id);
    return (
      section(
        esc(p.title),
        `${img(p)}<p>${date(p.date)} · ${esc(p.author)}${hideTopics ? "" : " · " + esc(p.category)}</p><p class="body">${esc(p.body || p.summary)}</p>${facebookButton(p.facebook)} ${ext(p.youtube, "Xem video")}<p>${(p.players || []).map(link).join(", ")} ${groupLinks(p)} ${p.match ? score(find(M, p.match)) : ""}</p>`,
      ) +
      section(
        "Bài liên quan",
        cards(
          A.filter(
            (a) =>
              a !== p &&
              (a.category === p.category ||
                (p.event && p.event === a.event) ||
                p.players?.some((i) => related(a, i))),
          ).slice(0, 4),
        ),
      )
    );
  }
  if (news || vid || stats || h2h)
    return `<h1>${nav[page]}</h1>${page === "khoanh-khac-an-tuong" ? historicMatches() + "<h2>2. Những khoảng khắc ấn tượng</h2>" : ""}${news && !hideTopics ? topics() : ""}${filters()}<div id="result"></div>`;
  const term = norm(q.get("q") || "");
  const filtered = (a) =>
    a.filter((o) =>
      norm([
        o.title,
        o.name,
        o.season,
        o.summary,
        o.tags,
        o.aliases,
        o.body,
      ]).includes(term),
    );
  const people = section("Game thủ", roster(filtered(P)));
  const events = section(
    "Giải đấu",
    group(filtered(E), (e) => e.type)
      .map(
        ([t, a]) =>
          `<h3>${esc(t || "Khác")}</h3>${a.map((e) => "<p>" + eventLink(e.id) + "</p>").join("")}`,
      )
      .join("") || empty("giải đấu"),
  );
  if (page === "game-thu")
    return id
      ? profile()
      : people;
  if (page === "giai-dau" && !id && q.has("archive")) {
    const entry = chronicleGroups.flatMap(g => g.events).find(e => e.name === q.get("archive"));
    if (entry) {
      const target = chronicleEventId(entry);
      if (target) location.replace(new URL("giai-dau/" + target + "/", document.baseURI));
      const player = P.find(p => p.id === q.get("player"));
      return chronicleArticle(entry, false) + (player
        ? section("Các trận của " + esc(player.name), "<p>Chưa có dữ liệu trận đấu của giải này.</p>") : "");
    }
  }
  if (page === "giai-dau")
    return id
      ? league()
      : tournamentHonours() + events +
          section("Bài viết theo giải đấu", groupNames(A).map(label => {
            const posts = A.filter(p => articleGroups(p).includes(label));
            return `<details class="event-posts"><summary>${esc(label)} · ${posts.length} bài viết</summary>${cards(posts)}</details>`;
          }).join("")) +
          section("Kết quả", matches([...done].reverse())) +
          section("Lịch thi đấu", matches(upcoming));
  if (page === "tim-kiem")
    return (
      "<h1>Kết quả tìm kiếm</h1>" +
      people +
      events +
      section("Tin tức", cards(filtered(A))) +
      section("Video", videos(filtered(V)))
    );
  if (page === "lich-su")
    return "<h1>Biên niên sử các nhà vô địch</h1>" + chronicleGroups.map(group =>
      section(group.title, (group.intro ? `<p>${esc(group.intro)}</p>` : "") +
        group.events.map(e => chronicleArticle(e)).join(""))
    ).join("") + (db.history.length ? section("Các cột mốc", db.history.map(o =>
      `<article class="timeline"><b>${date(o.date)}</b><h3>${esc(o.title)}</h3>${img(o)}${esc(o.body)} ${eventLink(o.event)} ${(o.players || []).map(link).join(", ")} ${o.match ? score(find(M, o.match)) : ""}</article>`
    ).join("")) : "");
  return section(
    "Tecmo World Cup Soccer & You",
    `<p>Tecmo Vietnam lưu giữ những trận đấu, câu chuyện và phân tích chiến thuật của cộng đồng người chơi Tecmo World Cup Soccer. Bạn có thể tìm lại một mùa giải, xem hành trình của từng game thủ hoặc so sánh hai đối thủ.</p><h3>Giao lưu và liên hệ</h3><p>Để thảo luận, gửi tư liệu hoặc đề nghị sửa hay gỡ thông tin, hãy liên hệ quản trị viên trong nhóm Facebook.</p>${ext(db.facebook, "Tham gia nhóm Facebook ↗", "btn")} ${ext(db.youtube, "Kênh YouTube")}<h3>Chính sách dữ liệu</h3><p>Thống kê chỉ bao gồm kết quả đã nhập. Tác giả giữ quyền đối với bài viết và hình ảnh. Vui lòng xin phép trước khi đăng lại. Bài gốc có thể yêu cầu tư cách thành viên. Video nhúng từ YouTube chịu chính sách của nền tảng này.</p>`,
  );
}
$("main").innerHTML = content();
if ($("#filters")) {
  const form = $("#filters");
  if (h2h && q.has("outcome")) {
    for (const field of form.elements) if (field.name && q.has(field.name)) field.value = q.get(field.name);
    form.style.display = "none";
  }
  form.oninput = () => {
    limit = 12;
    render();
  };
  document.querySelectorAll("[data-topic]").forEach(b=>b.onclick=()=>{form.elements.category.value=b.dataset.topic;form.oninput()});
  form.onreset = () => setTimeout(form.oninput, 0);
  form.onsubmit = (e) => e.preventDefault();
  render();
}
