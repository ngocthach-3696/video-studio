// usage: node mk-bia.cjs [name...] -> renders cover variants with headless Chrome (1080x1920 PNG). Tập lẻ Địa đạo Củ Chi.
// Backgrounds: python -I mk-nen.py sNNN OFF (scene frame pushed down, top faded to black).
const { execFileSync } = require("child_process");
const path = require("path");
const os = require("os");
const CHROME = "C:/Program Files/Google/Chrome/Application/chrome.exe";
const here = __dirname.split(path.sep).join("/");
// 2026-12-16 người dùng chọn: nền s010, tên tập + phụ đề A
const T1 = process.env.T1 ?? "ĐỊA ĐẠO CỦ CHI", T2 = process.env.T2 ?? "THÀNH PHỐ DƯỚI LÒNG ĐẤT";
const SUB = process.env.SUB ?? "Những đường hầm đào bằng tay<br>mà bom đạn không xóa nổi.";
// [file, background, size, size line 2, text top px, soft fade %]
const V = [
  ["BIA-CHON", "nen-s010-sach.jpg", 82, 64, 150, 40],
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
