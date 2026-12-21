// usage: node build-project.mjs  -> flow-jobs.json (one Flow job per scene: refs to attach + full prompt)
//        and project.json (narration + titles from kich-ban.md, image prompts below, camera accents).
// Tập lẻ "Nhà tù Côn Đảo", BẢN 2 (2026-12-18, viết mới: tội ác của Pháp và Mỹ). Scene k = k-th numbered line of kich-ban.md (102 cảnh).
// Bản 1 (chuyến đi tìm chuồng cọp 1970) nằm trong git 54b608c; ảnh/clip/giọng của bản 1 ở images/_v1, videos/v2/_v1, audio/_v1.
// REUSE: cảnh mới dùng lại ảnh của bản 1 (đã chép sang tên mới bằng reuse-v1.sh); các cảnh đó vẫn giữ prompt cũ để tham khảo.
// Style 2026-11-18: every image attaches ref-style-2.jpg + character sheets (uploaded as ref-<key>.jpg).
// Nhân vật: characters/make-jobs.mjs (sinh-vien, harkin, luce, chua-dao, linh-gac, tu-nhan; bản 2 thêm le-hong-phong, vo-thi-sau, co-van).
import fs from "node:fs";
import { fileURLToPath } from "node:url";
const DIR = fileURLToPath(new URL(".", import.meta.url));

const characters = {
  "sinh-vien": { name: "Cao Nguyên Lợi, sinh viên Sài Gòn 1970", look: "slim Vietnamese student about 22, short neat side-parted black hair, white short-sleeved shirt, dark grey trousers, black sandals" },
  "harkin": { name: "Tom Harkin, trợ lý dân biểu Mỹ 1970", look: "American man about 30, short dark-brown hair, clean-shaven, light-blue short-sleeved shirt, loosened thin dark tie, beige trousers, small black film camera on a strap" },
  "luce": { name: "Don Luce, phiên dịch", look: "tall thin American about 35, short light-brown hair, round wire-rimmed glasses, white short-sleeved shirt, khaki trousers, cloth shoulder bag" },
  "chua-dao": { name: "Đại tá Nguyễn Văn Vệ, chúa đảo", look: "stocky Vietnamese colonel about 45, thin moustache, pale khaki short-sleeved uniform, khaki peaked cap, short dark swagger cane" },
  "linh-gac": { name: "Lính gác nhà tù 1970", look: "lean Vietnamese guard about 30, plain olive uniform, olive soft cap, baton and a ring of iron keys" },
  "tu-nhan": { name: "Tù chính trị", look: "very thin Vietnamese man about 35, cropped black hair, faded grey-brown prison shirt and shorts, barefoot, iron ankle shackle" },
  "le-hong-phong": { name: "Lê Hồng Phong ở Côn Đảo 1940–1942", look: "Vietnamese man about 40, oval face, thick black hair combed back, thick straight eyebrows, calm resolute eyes, clean-shaven, thin, faded dark-blue prison shirt and trousers" },
  "vo-thi-sau": { name: "Võ Thị Sáu, 1952", look: "young southern Vietnamese woman about 19, oval face, black hair parted in the middle and tied low at the nape, calm brave eyes, plain light-blue ao ba ba blouse and black trousers, barefoot" },
  "co-van": { name: "Cố vấn nhà tù người Mỹ (USAID), 1960s–1970", look: "stocky American man about 50, short grey crew cut, square face, clean-shaven, white short-sleeved shirt, dark tie, grey trousers, clipboard" },
};

const STYLE = "Create a NEW image. Use the first attached cartoon image ONLY as the art-style reference: copy ONLY its drawing style, NEVER its content: do not copy any people, children, buildings, gates, trees or pink blossoms from it. Drawing style: a simple TV-cartoon look, big heads, simplified bodies, round white eyes with black dot pupils, bold simple eyebrows, simple line nose, simple mouth, very flat solid colours, thick uniform black outlines, no shading, no gradients, no texture, bright even light. Colours vivid and eye-catching like a bright TV cartoon (blue sky with white clouds and blue sea for day scenes, fresh green trees and vegetables, warm yellow-ochre prison walls, red tile roofs, grey concrete, rusty iron, khaki, olive, cream, orange accents), strong clean contrast, no pale or washed-out areas. Night, cell and sad scenes stay flat too: flat navy sky, flat grey concrete, flat yellow lamp light. ";
const CAST = "The other attached images are APPROVED character sheets: draw those characters with EXACTLY the same face, hair and clothes as in their sheets (do not copy the sheet layout or the beige background). ";
const END = " Characters large in the frame (about 60% of the frame height) unless the shot is a wide view; frame full edge to edge with period details, three depth layers. Every person has EXACTLY two arms and two hands. Historically accurate for southern Vietnam between 1862 and 1975: no modern objects, no smartphones, no screens. No flags at all. No badges, no insignia, no rank stars, no unit patches, no numbers or markings on uniforms, vehicles or ships. No blood, no wounds, no gore, no dead bodies, no skeletons, no weapons pointed at anyone; prisoners are drawn thin but dignified. NO pink or white blossoms anywhere: no cherry trees, no peach trees, no flowering trees, no falling petals. No old man with a grey goatee. No text, no letters, no numbers, no captions, no watermark anywhere; any sign, board, paper, book, magazine or map is BLANK or shows ONLY plain lines, never letters, never fake words. Generate exactly 1 image, vertical 9:16.";
const TOP = " Keep the top quarter of the frame simple (sky, wall top, roof or darkness), room for a big title.";
const NOBODY = " Nobody in the scene: no people, no figures, no faces.";
const HANDS = " Only hands visible, no faces.";
// places & groups (constants so every scene matches)
const PRISON = "the Con Dao (Con Son island) prison: long low colonial buildings with yellow-ochre plastered walls and red tile roofs, high thick yellow-ochre outer walls, heavy dark iron gates, big old tropical almond and tamarind trees, green hills of the island behind";
const CAGE = "the tiger cages seen from the guards' walkway: a long low building with two rows of small grey concrete cells that have NO ceiling, the top of every cell covered by a grid of rusty iron bars; a narrow raised walkway runs above the grids along the building; round wooden buckets of white lime powder stand in a row along the walkway";
const CELL = "inside one small grey concrete cell of the tiger cages, seen from inside: bare concrete floor and walls, the 'ceiling' is a grid of rusty iron bars with daylight and a narrow walkway above it";
const XALIM = "a narrow dark stone solitary cell of the French era: thick yellow-grey stone walls, a heavy iron door with a tiny barred window high up, a thin straw mat on a stone bench, an iron shackle bar at the foot of the bench";
const FR = "French colonial prison guards: khaki uniforms, round white pith helmets, plain, no insignia";
const FROFF = "a French colonial officer: white uniform, white pith helmet, thin moustache, plain, no insignia";
const PRIS = "thin Vietnamese prisoners in faded grey-brown prison shirts and shorts, barefoot, cropped hair";
const SEA = "the open blue sea around Con Dao island, green steep island hills";
const TAO = "a young Vietnamese schoolgirl prisoner about 16, small and thin, long black hair tied back, a faded white ao ba ba blouse and black trousers, barefoot, a calm stubborn face";
const SAIGON = "South Vietnamese prison guards of the 1960s: plain olive uniforms, olive soft caps, wooden batons, no insignia";
const MAP = "a hand-drawn map in pencil on a plain sheet of paper: simple lines of two gates, a turning path, a small square garden and a tiny door in a wall, only lines and boxes, no letters";

// [image prompt, characters[]] in script order (102 scenes). REUSE[n] = old scene number of bản 1 whose image/clip is reused.
const REUSE = { 2: 17, 3: 25, 4: 26, 8: 11, 9: 12, 11: 13, 12: 14, 13: 15, 14: 16, 30: 18, 31: 19, 32: 20, 33: 21, 34: 22, 35: 23, 37: 27,
  57: 29, 67: 62, 68: 63, 69: 64, 70: 66, 71: 24, 72: 40, 73: 43, 74: 2, 75: 54, 76: 58, 77: 68, 78: 75, 79: 74, 80: 78, 81: 80,
  82: 81, 83: 82, 84: 84, 85: 85, 90: 69, 91: 86, 92: 91, 99: 9, 100: 95 };
const R = (n) => [`(dùng lại ảnh s${String(n).padStart(3, "0")} của bản 1)`, []];
const S = [
  // ── Hook
  /* 1 */ [`Very wide sunny view of Con Dao island: turquoise clear water, a white sand beach, green hills, a few palm trees, a calm paradise; far away on the shore, small yellow-ochre prison walls hidden among the trees.` + NOBODY + TOP, []],
  /* 2 */ R(17),
  /* 3 */ R(25),
  /* 4 */ R(26),
  /* 5 */ [`At night on the deck of an old prison boat crossing a dark navy sea toward a black island, the young woman stands calm and straight between two ${FR}; moonlight on the water.`, ["vo-thi-sau"]],
  /* 6 */ [`Outside a big iron prison gate in daylight, a thin released prisoner sits on the ground because his legs cannot hold him, his thin legs folded under him, hands on the ground, looking up at the sky; the gate behind him.`, ["tu-nhan"]],
  /* 7 */ [`Two-part picture split down the middle over the same yellow-ochre prison wall: on the LEFT ${FROFF} holding a big iron key ring; on the RIGHT the American adviser in a white short-sleeved shirt holding a thick bundle of green dollar banknotes and a clipboard; both standing in front of the same iron gate.` + TOP, ["co-van"]],
  /* 8 */ R(11),
  /* 9 */ R(12),
  /* 10 */ [`Close-up inside a dark cell: a thin prisoner sitting against the wall behind iron bars, his eyes calm, steady and unbroken, a thin line of light on his face.`, ["tu-nhan"]],
  /* 11 */ R(13),
  // ── Hồi 1: Pháp dựng ngục
  /* 12 */ R(14),
  /* 13 */ R(15),
  /* 14 */ R(16),
  /* 15 */ [`A wooden pier on Con Dao island: ${FR} leading a line of Vietnamese prisoners in plain brown clothes, chained together at the ankles, off a ship onto the island; the prisoners keep their heads high.`, []],
  /* 16 */ [`1908: two Vietnamese Confucian scholars arriving at the prison as prisoners, in plain white prison clothes with chained ankles: one about 36 with a thin face, high forehead, short cropped black hair and a thick black moustache (Phan Chau Trinh); the other about 32 with a long thin face, short black hair and a thin black moustache (Huynh Thuc Khang); both calm and dignified; ${FR} behind them.`, []],
  /* 17 */ [`Under a blazing sun in a stone quarry on the island: the scholar with short cropped hair and a thick black moustache (Phan Chau Trinh), in white prison clothes, raising a heavy hammer over a big rock, his face proud and calm as if reciting a poem; other prisoners breaking stones behind; a French guard in a white pith helmet watching.`, []],
  /* 18 */ [`The first camp of the prison (Banh I): a long colonial building with yellow-ochre walls, red tiles and a heavy iron gate, seen from the dusty yard; ${FR} at the gate.` + TOP, []],
  /* 19 */ [`Inside a low, dark, cramped underground rice-mill room: ${PRIS} pushing the long wooden handles of big round stone grinding mills, the air thick with yellow-brown husk dust, one small barred window high up.`, []],
  /* 20 */ [`Close: an exhausted thin prisoner in the dusty rice-mill room leaning on the mill handle, covering his mouth with his fist while coughing, dust swirling; dignified, no blood.`, ["tu-nhan"]],
  /* 21 */ [`A grim cow pen of the prison: a wooden cattle shed with a few thin cows, and beside it a deep square concrete pit filled with dark brown muddy water and dung, a narrow drain channel running into it from the shed.` + NOBODY, []],
  /* 22 */ [`At the edge of the deep dung pit by the cow shed, two ${FR} holding a thin prisoner by the arms, about to push him in; the prisoner stiff and defiant; no violence shown beyond that.`, ["tu-nhan"]],
  /* 23 */ [`1930: ${PRIS} with chained ankles carrying heavy stones and logs up a steep jungle mountain path, building a stone bridge pier over a deep ravine; ${FR} with rattan whips watching; harsh sun.` + TOP, []],
  /* 24 */ [`On the jungle mountain path by the unfinished stone bridge pier: a huge fallen tree trunk and tumbled rocks across the path, an abandoned wicker basket, a dropped iron ankle shackle and a dented tin cup; grim silence.` + NOBODY, []],
  /* 25 */ [`Two finished stone bridge piers standing alone on either side of a deep misty jungle ravine with nothing between them, dark green trees, eerie and quiet.` + NOBODY + TOP, []],
  /* 26 */ [`1930s: a crowded prison ship arriving at the Con Dao pier, many young Vietnamese political prisoners in white and brown clothes stepping down in a long line, ${FR} with batons around them.` + TOP, []],
  /* 27 */ [`In a prison yard, three Vietnamese political prisoners of the 1930s standing side by side in faded prison clothes, dignified and calm: on the left a man about 42, thin face, black moustache, short hair (Ton Duc Thang); in the middle a tall slim young man about 25 with thick wavy black hair and a long face (Pham Van Dong); on the right a slim young man about 20 with short black hair and a serious face (Le Duc Tho).`, []],
  /* 28 */ [`Inside a crowded communal cell: ${PRIS} sitting in a circle on the floor; one prisoner writes simple lines (no letters) on the concrete floor with a piece of charcoal while the others watch and learn eagerly.`, []],
  /* 29 */ [`Night inside the communal cell: a tiny oil lamp, prisoners leaning over a small hidden blank notebook and whispering a lesson; outside the barred door a French guard dozes, unaware.`, []],
  // ── Hồi 2: Chuồng cọp và những cái chết
  /* 30 */ R(18),
  /* 31 */ R(19),
  /* 32 */ R(20),
  /* 33 */ R(21),
  /* 34 */ R(22),
  /* 35 */ R(23),
  /* 36 */ [`High view of a row of tiger cage cells with NO roof at all above the iron bar grids: on the left half, harsh sun blazing straight down into the cells; on the right half, heavy rain pouring straight down through the bars; prisoners below hunched against the walls.`, []],
  /* 37 */ R(27),
  /* 38 */ [`${XALIM}; the man sits on the stone bench in the dim light, his ankle in the iron shackle bar, back straight, calm and resolute.` + TOP, ["le-hong-phong"]],
  /* 39 */ [`${XALIM}; the man, much thinner now, lies on the straw mat, too weak to sit up, but his eyes stay open and calm, looking at the small light from the barred window.`, ["le-hong-phong"]],
  /* 40 */ [`${XALIM}, now empty: the straw mat folded, the open shackle bar, a beam of light from the tiny window falling on the empty bench; silence.` + NOBODY + TOP, []],
  /* 41 */ [`In the dim solitary cell, the weak man whispering through the small gap of the iron door to a fellow prisoner outside, who listens with tears in his eyes and nods firmly.`, ["le-hong-phong", "tu-nhan"]],
  /* 42 */ [`On a bare wooden prison bunk: a pair of round glasses, a worn folded blank newspaper and a pen left behind, lit by a thin ray of light; the owner gone.` + NOBODY, []],
  /* 43 */ [`A dark navy night sea, a small prison boat with one yellow lamp crossing toward the black silhouette of Con Dao island.` + NOBODY + TOP, []],
  /* 44 */ [`Inside Chi Hoa prison in Saigon at night: two ${FR} leading the young woman out of a cell along a corridor; she walks calm and straight, chin up.`, ["vo-thi-sau"]],
  /* 45 */ [`Waist-up portrait of the young woman standing by the sea on Con Dao island, the wind in her hair, a calm brave face, a gentle smile.` + TOP, ["vo-thi-sau"]],
  /* 46 */ [`At night in a small colonial office on the island, ${FROFF} reading a blank paper by lamplight and nodding, a guard waiting; secret and cold.`, []],
  /* 47 */ [`Dawn on Con Dao: an empty sandy yard inside the prison walls, a single plain wooden post far away, the sky turning orange, a few seabirds flying away; quiet and heavy.` + NOBODY + TOP, []],
  /* 48 */ [`At dawn, the young woman stands straight with her head high and pushes away with one hand a strip of black cloth held out by a French soldier's hand; she wants to look ahead with open eyes; no guns visible.`, ["vo-thi-sau"]],
  /* 49 */ [`Hang Duong cemetery on Con Dao: rows and rows of small plain white graves without names under tall green casuarina trees, incense smoke drifting, evening light.` + NOBODY + TOP, []],
  // ── Hồi 3: Mỹ thay Pháp
  /* 50 */ [`1954: French soldiers in khaki and pith helmets boarding a grey ship at a pier with their bags, heads down, defeated; the ship leaving.` + TOP, []],
  /* 51 */ [`At the Con Dao prison gate: ${FROFF} handing a big ring of iron keys to a South Vietnamese official in a plain grey suit; the prison walls behind.`, []],
  /* 52 */ [`The South Vietnamese official in a grey suit holding the iron key ring at the prison gate; behind him stands a big American adviser with his hand on the official's shoulder, like a puppet master.`, ["co-van"]],
  /* 53 */ [`At the island pier: wooden crates marked only with plain painted stripes being unloaded from an American cargo ship, one crate open and full of green dollar banknotes; the prison walls behind.` + NOBODY + TOP, []],
  /* 54 */ [`In the prison yard, the American adviser with his clipboard inspecting a line of thin prisoners, ticking boxes, a South Vietnamese guard beside him listening.`, ["co-van", "linh-gac"]],
  /* 55 */ [`A newly rebuilt block of solitary cells: three long low concrete buildings with many small iron doors in a row, grey and cold, beside an old cow shed.` + NOBODY, []],
  /* 56 */ [`A crowd of new prisoners stepping off a ship at the Con Dao pier: university students in white shirts, farmers in brown clothes and conical hats, women in ao ba ba; ${SAIGON} around them.` + TOP, []],
  /* 57 */ R(29),
  /* 58 */ [`1957, a bare prison office: a South Vietnamese official in a white shirt pushes a BLANK typed paper and a pen across a wooden table toward a thin prisoner sitting opposite; the prisoner keeps both hands flat on the table, refusing, chin up; ${SAIGON} standing behind.`, ["tu-nhan"]],
  /* 59 */ [`Inside a dark underground stone pit cell reached by narrow stone steps from a barred trapdoor above: on the stone floor a heavy wooden mallet, a wooden baton, iron handcuffs and leg irons chained together.` + NOBODY, []],
  /* 60 */ [`Close-up: a dented tin bowl with a small heap of grey rice and a pinch of white salt on a bare wooden plank, a thin bony prisoner's hand resting beside it; nothing else.` + HANDS, []],
  /* 61 */ [`Night: a short line of thin prisoners, heads up and unbroken, marched by ${SAIGON} toward the low tiger cages building, a few lamps on the walls.` + TOP, []],
  /* 62 */ [`Hang Duong cemetery in 1961: rows of fresh low earth graves marked only with small plain wooden stakes under casuarina trees, grey sky, quiet.` + NOBODY + TOP, []],
  /* 63 */ [`Morning in the prison yard: prisoners lined up in rows facing a tall flagpole (the flag is outside the frame at the top); ${SAIGON} walking along the rows with raised batons; tension.` + TOP, []],
  /* 64 */ [`In the same yard line-up, the girl stands perfectly still and straight with her arms at her sides and her chin up, refusing to salute, while a guard in olive turns toward her angrily.`, ["linh-gac"]],
  /* 65 */ [`In a dark cell, the girl sits hunched on the concrete floor holding her lower back with one hand, in pain but her eyes still steady and proud; the shadow of iron bars over her.`, []],
  /* 66 */ [`A grim interrogation room: a bare wooden chair, a hand-crank field telephone with loose wires on a table, a bottle of fish sauce and a bowl of red chillies, a bucket of soapy water, a single hanging lamp.` + NOBODY, []],
  /* 67 */ R(62),
  /* 68 */ R(63),
  /* 69 */ R(64),
  /* 70 */ R(66),
  // ── Hồi 4: Tấm bản đồ
  /* 71 */ R(24),
  /* 72 */ R(40),
  /* 73 */ R(43),
  /* 74 */ R(2),
  /* 75 */ R(54),
  /* 76 */ R(58),
  /* 77 */ R(68),
  /* 78 */ R(75),
  /* 79 */ R(74),
  // ── Hồi 5: Chuồng cọp kiểu Mỹ
  /* 80 */ R(78),
  /* 81 */ R(80),
  /* 82 */ R(81),
  /* 83 */ R(82),
  /* 84 */ R(84),
  /* 85 */ R(85),
  /* 86 */ [`January 1973: a big round conference table in a grand Paris hall, diplomats in dark suits signing blank papers, chandeliers above.` + TOP, []],
  /* 87 */ [`At the Con Dao prison gate, ${SAIGON} hurriedly pushing a group of very thin prisoners out of the gate, glancing nervously at a white ship approaching on the sea.`, []],
  /* 88 */ [`Outside the prison, a group of released prisoners sitting on the ground, unable to stand, their legs thin and bent, some leaning on each other; dignified faces; families running toward them.`, []],
  /* 89 */ [`Close: a thin released prisoner moving forward crouched on his hands, dragging his weak bent legs along a dirt road, his face determined.`, ["tu-nhan"]],
  /* 90 */ R(69),
  // ── Kết
  /* 91 */ R(86),
  /* 92 */ R(91),
  /* 93 */ [`Hang Duong cemetery at dusk seen from high: a huge field of small white graves stretching far under the casuarina trees, many incense sticks glowing.` + NOBODY + TOP, []],
  /* 94 */ [`Inside an empty tiger cage cell: an opened iron shackle, an overturned bucket of white lime, an empty tin bowl and a worn straw mat on the concrete floor, light through the iron bars above.` + NOBODY, []],
  /* 95 */ [`Four objects on a plain dark background in a row, each lit by a small spotlight: an opened iron ankle shackle, a pair of broken round glasses, a single worn sandal, a tin cup; quiet and heavy.` + NOBODY, []],
  /* 96 */ [`Close-up of a thin prisoner's face behind the bars, eyes burning with quiet determination, a slight proud smile.`, ["tu-nhan"]],
  /* 97 */ [`Inside a crowded cell, a thin prisoner teaches a younger prisoner to write simple lines (no letters) on the floor with a piece of charcoal, both smiling.`, ["tu-nhan"]],
  /* 98 */ [`In the prison yard, a thin woman prisoner stands perfectly straight in a row of bowing prisoners, chin up, unmoving, morning sun behind her.`, []],
  /* 99 */ R(9),
  /* 100 */ R(95),
  /* 101 */ [`Present day Con Dao: a bright green island under a blue sky, a white beach, and the Hang Duong cemetery among the green trees with soft incense smoke rising; peaceful.` + NOBODY + TOP, []],
  /* 102 */ [`Evening on Con Dao: the sea and sky orange and calm, the old yellow prison wall with its iron gate standing open, green trees, seabirds.` + NOBODY, []],
];

// ── read script lines in order
const lines = [];
for (const l of fs.readFileSync(DIR + "kich-ban.md", "utf8").split(/\r?\n/)) {
  const m = l.match(/^(\d+)\.\s+(.*)$/);
  if (m) lines.push(m[2]);
}
if (lines.length !== S.length) throw new Error(`kịch bản ${lines.length} câu, prompt ${S.length}`);
const ttsFile = DIR + "tts-ngat-nhip.txt";
if (fs.existsSync(ttsFile)) {
  const tts = fs.readFileSync(ttsFile, "utf8").trim().split(/\r?\n/);
  if (tts.length !== S.length) console.warn(`(tts-ngat-nhip.txt ${tts.length} dòng ≠ ${S.length} cảnh: chưa viết lời đọc cho bản 2)`);
}
const audioOk = S.every((_, i) => fs.existsSync(DIR + `audio/s${String(i + 1).padStart(3, "0")}.mp3`));
if (!audioOk) console.warn("(chưa có đủ audio/sNNN.mp3: project.json chưa render được, flow-jobs.json dùng được)");

const job = (id, [image, chars]) => ({ id, refs: ["ref-style-2.jpg", ...chars.map((k) => `ref-${k}.jpg`)], prompt: STYLE + (chars.length ? CAST : "") + image + END });
const jobs = [];
const scenes = lines.map((text, i) => {
  let title;
  const m = text.match(/`\[([^\]]+)\]`\s*/);
  if (m) { title = m[1].replace(/\s*\|\s*/g, "\\N"); text = text.replace(m[0], ""); }
  const narration = text.replace(/\s*⚠.*$/, "").replace(/\s*\*\([^)]*\)\*/g, "").trim();
  const [image, chars] = S[i];
  const s = { narration, image };
  if (title) s.title = title;
  if (chars.length) s.characters = chars;
  if (!REUSE[i + 1]) jobs.push(job("s" + String(i + 1).padStart(3, "0"), S[i]));
  return s;
});
for (const n of [1, 7, 80, 84]) scenes[n - 1].titleSize = 92;

// camera accents (src/camera.py): punch, whip, shake, black
const Z = (x, y, z, t = 0) => ({ t, x, y, z });
const PUNCH = (x, y, z, shake) => ({ path: [Z(0.5, 0.5, 1), Z(x, y, z, 0.45), Z(x, y, z * 1.03, 1)], ease: "out", ...(shake ? { shake: { at: shake, dur: 0.4, amp: 0.006 } } : {}) });
const WHIP = (dir) => ({ whip: { dir, dur: 0.3 }, path: [Z(0.5, 0.5, 1.07), Z(0.5, 0.5, 1, 1)] });
const BLACK = (s) => ({ black: s, path: [Z(0.5, 0.5, 1), Z(0.5, 0.5, 1.06, 1)] });
const SHAKE = { path: [Z(0.5, 0.5, 1.05), Z(0.5, 0.5, 1, 1)], shake: { at: 0.2, dur: 0.5, amp: 0.01 } };
const TILT_DOWN = { path: [Z(0.5, 0.3, 1.25), Z(0.5, 0.7, 1.25, 1)], ease: "inout" };
const CAMERA = {
  3: PUNCH(0.5, 0.55, 1.35), 15: WHIP("left"), 19: TILT_DOWN, 22: SHAKE, 30: WHIP("right"), 38: BLACK(0.4), 47: BLACK(0.5),
  50: WHIP("left"), 53: PUNCH(0.5, 0.6, 1.3), 63: SHAKE, 66: PUNCH(0.5, 0.55, 1.3), 69: SHAKE, 71: WHIP("right"),
  86: WHIP("left"), 91: BLACK(0.5), 95: PUNCH(0.5, 0.5, 1.25),
};
// AI clips: videos/v2/<id>-<nguồn>.mp4 → videos/<id>.mp4. Bản 2: dùng lại 6 clip Omni của bản 1 (reuse-v1.sh đã chép sang tên mới).
const CLIP_SRC = Object.fromEntries("s001 s005 s008 s011 s012 s014 s019 s034 s037 s049 s069 s074".split(" ").map((id) => [id, "omni"]));
// HyperFrames (duyệt 2026-12-16), chép từ bản 1: ban-do → s013, so-do-1 → s031, so-do-2 → s032, phong-1 → s076, hop-dong → s081.
const HF = ["s013", "s031", "s032", "s076", "s081"];
for (const id of HF) CLIP_SRC[id] = "hf";
for (const id of ["s012", "s069", "s074"]) CLIP_SRC[id] = "noi"; // 2 clip Omni nối (bản 2, 2026-12-19)
fs.mkdirSync(DIR + "videos", { recursive: true });
const CLIPS = [];
for (const [id, m] of Object.entries(CLIP_SRC)) if (fs.existsSync(DIR + `videos/v2/${id}-${m}.mp4`)) {
  fs.copyFileSync(DIR + `videos/v2/${id}-${m}.mp4`, DIR + `videos/${id}.mp4`); CLIPS.push(id);
}
for (const id of CLIPS) scenes[Number(id.slice(1)) - 1].video = CLIP_SRC[id];
for (const id of HF) { const sc = scenes[Number(id.slice(1)) - 1]; sc.veoAudio = false; if (["s031", "s076", "s081"].includes(id)) delete sc.title; }
for (const [n, c] of Object.entries(CAMERA)) if (!CLIPS.includes("s" + String(n).padStart(3, "0"))) scenes[n - 1].camera = c;

const SLUG = "nha-tu-con-dao";
const project = {
  title: "Nhà tù Côn Đảo",
  series: "Tập lẻ",
  draft: "bản 2, viết mới 2026-12-18 (tội ác của Pháp và Mỹ), chờ duyệt",
  preset: "cartoon-flat",
  format: "9:16",
  imageProvider: "manual",
  animate: CLIPS.length ? "flow" : "none",
  animateScope: "marked",
  clipSpeed: "original",
  veoAudio: { volume: 1, lufs: -24 },
  motion: "alternate",
  pace: { tail: 2.5 },
  tts: "manual",
  voiceNote: "vibi.pro, giọng Tuấn Anh = ElevenLabs HG0MlJIknmaXREpTckfK, eleven_v3, stability 0.5, speed 1, lời từ tts-ngat-nhip.txt",
  brand: { logo: "auto", watermark: null, logoWidth: 0.18, logoOpacity: 0.7, logoBlur: 0.8, logoMarginX: 0.06 },
  loudnorm: -16,
  music: `projects/tap-le/${SLUG}/music/bgm.wav`,
  musicStart: 0,
  musicVolume: 1.0,
  subtitles: false,
  titleStyle: { marginV: 190 },
  characters,
  scenes,
};
fs.writeFileSync(DIR + "project.json", JSON.stringify(project, null, 1) + "\n");
fs.writeFileSync(DIR + "flow-jobs.json", JSON.stringify(jobs, null, 1) + "\n");
console.log(`project.json: ${scenes.length} cảnh, ${Object.keys(characters).length} nhân vật; flow-jobs.json: ${jobs.length} job (ảnh mới), ${Object.keys(REUSE).length} cảnh dùng lại ảnh bản 1`);
// BLANK cần chèn chữ sau khi có ảnh: s018 biển trại "BANH I"? (không, cổng không có biển), s039 tờ báo (để trống), s091 = s009 cũ (đã có chữ).
// Để trống có chủ đích: s026 vở, s043 giấy, s078 giấy ký.
