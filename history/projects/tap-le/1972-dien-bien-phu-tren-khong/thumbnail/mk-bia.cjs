// usage: node mk-bia.cjs [name...] -> renders cover variants with headless Chrome (1080x1920 PNG). Tập lẻ Điện Biên Phủ trên không 1972.
// Backgrounds: python -I mk-nen.py sNNN OFF (scene frame pushed down, top faded to black).
const { execFileSync } = require("child_process");
const path = require("path");
const os = require("os");
const CHROME = "C:/Program Files/Google/Chrome/Application/chrome.exe";
const here = __dirname.split(path.sep).join("/");
const T1 = process.env.T1 ?? "ĐIỆN BIÊN PHỦ", T2 = process.env.T2 ?? "TRÊN KHÔNG";
const SUB = process.env.SUB ?? "Hai quả tên lửa quá hạn,<br>hai chiếc B-52 bốc cháy.";
// [file, background, size, size line 2, text top px, soft fade %]
const V = [
  ["BIA-CHON", "nen-s053.jpg", 82, 82, 150, 40],
];
const ONLY = process.argv.slice(2);
for (const [out, bg, fs, fs2, top, soft] of V) {
  if (ONLY.length && !ONLY.includes(out)) continue;
  const q = new URLSearchParams({ bg, t1: T1, t2: T2, sub: SUB, fs, fs2, top, soft }).toString();
  execFileSync(CHROME, ["--headless=new", "--disable-gpu", "--hide-scrollbars", "--allow-file-access-from-files",
    `--user-data-dir=${path.join(os.tmpdir(), "bia-chrome")}`, `--screenshot=${here}/${out}.png`,
    "--window-size=1080,1920", "--virtual-time-budget=3000", `file:///${here}/bia.html?${q}`], { stdio: "ignore" });
  console.log(out);
}
