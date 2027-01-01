// 서버(40일 뒤 삭제)의 버스 도착 기록을 날짜별 파일로 영구 보관
import fs from "node:fs";
fs.mkdirSync("data", { recursive: true });
const r = await fetch("https://bus5515.aaspzh.workers.dev/times");
if (!r.ok) throw new Error("서버 응답 " + r.status);
const { rows } = await r.json(); if (!Array.isArray(rows) || !rows.length) throw new Error("기록 없음");
const NAME = { 4: "대학동고시촌입구", 20: "봉천사거리", 28: "고시촌입구" }, days = {};
for (const [d, ord, veh, eta] of rows) (days[d] ||= []).push([ord, NAME[ord] || "", veh, new Date(eta * 1000 + 324e5).toISOString().slice(0, 19).replace("T", " "), eta].join(","));
for (const [d, L] of Object.entries(days)) {
  const f = "data/" + d + ".csv", old = fs.existsSync(f) ? fs.readFileSync(f, "utf8").trim().split("\n").length - 1 : 0;
  if (L.length >= old) fs.writeFileSync(f, "순번,정류장,차량ID,도착시각,epoch\n" + L.join("\n") + "\n");
  console.log(d, L.length);
}
