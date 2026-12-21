// usage: node mk-bia.cjs [name...] -> renders cover variants with headless Chrome (1080x1920 PNG). Tập lẻ Nhà tù Côn Đảo.
// Backgrounds: python -I mk-nen.py sNNN OFF (scene frame pushed down, top faded to black).
// Côn Đảo: python -I mk-nen.py s036 380 (đẩy xuống để logo không chạm đầu lính).
const { execFileSync } = require("child_process");
const path = require("path");
const os = require("os");
const CHROME = "C:/Program Files/Google/Chrome/Application/chrome.exe";
const here = __dirname.split(path.sep).join("/");
// 2026-12-21 người dùng chọn: nền 3 (s036), tiêu đề A, phụ đề 1
const T1 = process.env.T1 ?? "NHÀ TÙ CÔN ĐẢO", T2 = process.env.T2 ?? "ĐỊA NGỤC TRẦN GIAN";
const SUB = process.env.SUB ?? "Hai đời chủ ngục, Pháp rồi Mỹ,<br>vẫn không bẻ gãy được ý chí.";
// [file, background, size, size line 2, text top px, soft fade %]
const V = [
  ["BIA-CHON", "nen-s036.jpg", 82, 82, 150, 40],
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
