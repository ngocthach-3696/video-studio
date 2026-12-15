// usage: node mk-bia.cjs [name...] -> renders cover variants with headless Chrome (1080x1920 PNG). Episode 1954.
// Backgrounds: python -I mk-nen.py sNNN OFF (scene frame pushed down, top faded to black).
const { execFileSync } = require("child_process");
const path = require("path");
const os = require("os");
const CHROME = "C:/Program Files/Google/Chrome/Application/chrome.exe";
const here = __dirname.split(path.sep).join("/");
// 2026-12-04 title chosen by the user; subtitle fixed for the Võ Nguyên Giáp series
const T1 = process.env.T1 ?? "ĐIỆN BIÊN PHỦ", T2 = process.env.T2 ?? "56 NGÀY ĐÊM";
const SUB = process.env.SUB ?? "Những trận đánh làm nên<br>tên tuổi Đại tướng Võ Nguyên Giáp.";
// [file, background, size, size line 2, text top px, soft fade %]
const V = [
  ["nen-1", "nen-s090.jpg", 82, 82, 190, 40],
  // 2026-12-04 user: background 1 (s090, OFF 300) -> BIA-CHON
  ["BIA-CHON", "nen-s090.jpg", 82, 82, 190, 40],
  ["nen-2", "nen-s093.jpg", 82, 82, 190, 40],
  ["nen-3", "nen-s007.jpg", 82, 82, 190, 40],
  ["nen-4", "nen-s001.jpg", 82, 82, 190, 40],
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
