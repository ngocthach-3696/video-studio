// usage: node build-project.mjs  -> flow-jobs.json (one Flow job per scene: refs to attach + full prompt)
//        and project.json (narration + titles from kich-ban.md, image prompts below, camera accents).
// Tập lẻ "Nhà tù Côn Đảo" (2026-12-15). Scene k = k-th numbered line of kich-ban.md (95 scenes; 95 = câu chào A).
// Style 2026-11-18: every image attaches ref-style-2.jpg + character sheets (uploaded as ref-<key>.jpg).
// Nhân vật: characters/make-jobs.mjs (sinh-vien = Cao Nguyên Lợi, harkin, luce, chua-dao = đại tá Nguyễn Văn Vệ, linh-gac, tu-nhan).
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
};

const STYLE = "Create a NEW image. Use the first attached cartoon image ONLY as the art-style reference: copy ONLY its drawing style, NEVER its content: do not copy any people, children, buildings, gates, trees or pink blossoms from it. Drawing style: a simple TV-cartoon look, big heads, simplified bodies, round white eyes with black dot pupils, bold simple eyebrows, simple line nose, simple mouth, very flat solid colours, thick uniform black outlines, no shading, no gradients, no texture, bright even light. Colours vivid and eye-catching like a bright TV cartoon (blue sky with white clouds and blue sea for day scenes, fresh green trees and vegetables, warm yellow-ochre prison walls, red tile roofs, grey concrete, rusty iron, khaki, olive, cream, orange accents), strong clean contrast, no pale or washed-out areas. Night, cell and sad scenes stay flat too: flat navy sky, flat grey concrete, flat yellow lamp light. ";
const CAST = "The other attached images are APPROVED character sheets: draw those characters with EXACTLY the same face, hair and clothes as in their sheets (do not copy the sheet layout or the beige background). ";
const END = " Characters large in the frame (about 60% of the frame height) unless the shot is a wide view; frame full edge to edge with period details, three depth layers. Every person has EXACTLY two arms and two hands. Historically accurate for southern Vietnam around 1940-1975: no modern objects, no smartphones, no screens. No flags at all. No badges, no insignia, no rank stars, no unit patches, no numbers or markings on uniforms, vehicles or ships. No blood, no wounds, no gore, no dead bodies, no skeletons; prisoners are drawn thin but dignified. NO pink or white blossoms anywhere: no cherry trees, no peach trees, no flowering trees, no falling petals. No old man with a grey goatee. No text, no letters, no numbers, no captions, no watermark anywhere; any sign, board, paper, magazine or map is BLANK or shows ONLY plain lines, never letters, never fake words. Generate exactly 1 image, vertical 9:16.";
const TOP = " Keep the top quarter of the frame simple (sky, wall top, roof or darkness), room for a big title.";
const NOBODY = " Nobody in the scene: no people, no figures, no faces.";
const HANDS = " Only hands visible, no faces.";
// places & groups (constants so every scene matches)
const PRISON = "the Con Dao (Con Son island) prison: long low colonial buildings with yellow-ochre plastered walls and red tile roofs, high thick yellow-ochre outer walls, heavy dark iron gates, big old tropical almond and tamarind trees, green hills of the island behind";
const GARDEN = "a neat vegetable garden of water spinach beds (bright green leaves) inside the prison, right against a high yellow-ochre wall; in the corner of that wall a small plain dark iron door, with no path at all leading to it";
const DOOR = "the small plain dark iron door in the corner of the high yellow-ochre wall beside the water spinach garden";
const CAGE = "the tiger cages seen from the guards' walkway: a long low building with two rows of small grey concrete cells that have NO ceiling, the top of every cell covered by a grid of rusty iron bars; a narrow raised walkway runs above the grids along the building; round wooden buckets of white lime powder stand in a row along the walkway";
const CELL = "inside one small grey concrete cell of the tiger cages, seen from inside: bare concrete floor and walls, the 'ceiling' is a grid of rusty iron bars with daylight and a narrow walkway above it";
const DELEG = "the American visitors: two US congressmen in light suits (one an older African-American man with glasses and a thin moustache, the other a middle-aged white man with short hair)";
const FR = "French colonial prison guards of 1940: khaki uniforms, round white pith helmets";
const SEA = "the open blue sea around Con Dao island, green steep island hills";
const MAP = "a hand-drawn map in pencil on a plain sheet of paper: simple lines of two gates, a turning path, a small square garden and a tiny door in a wall, only lines and boxes, no letters";

// [image prompt, characters[]] in script order (95 scenes)
const S = [
  // ── Hook
  /* 1 */ [`Wide sunny view of ${GARDEN}, the green water spinach very bright against the yellow wall, the tops of the prison roofs behind; a hint of something hidden behind the wall.` + NOBODY + TOP, []],
  /* 2 */ [`The prison commandant in khaki leading ${DELEG}, the aide with a camera and the interpreter with glasses along a path inside ${PRISON}, the commandant gesturing politely with his cane.`, ["chua-dao", "harkin", "luce"]],
  /* 3 */ [`Close: the commandant smiling stiffly, pointing his cane at the bright water spinach beds, proud as a host; the garden and yellow wall behind.`, ["chua-dao"]],
  /* 4 */ [`The interpreter with round glasses crouches in the vegetable garden and pulls up one water spinach plant; the commandant behind him stops smiling.`, ["luce", "chua-dao"]],
  /* 5 */ [`Extreme close-up: a hand holding the pulled-up water spinach plant, its short white roots clean with no soil on them, obviously just stuck in the ground.` + HANDS, []],
  /* 6 */ [`${DOOR}: the camera looks at the little iron door half hidden in the corner, the vegetables growing right up to the wall, no path to the door; quiet, mysterious.` + NOBODY, []],
  /* 7 */ [`The commandant steps in front of the small iron door, waving his hand dismissively, an awkward smile, sweat drop on his temple.`, ["chua-dao"]],
  /* 8 */ [`The young aide with the camera calmly unfolds a small sheet of paper from his shirt pocket, glancing from the paper to the wall.`, ["harkin"]],
  /* 9 */ [`Close-up on the paper: ${MAP}, held in two hands, the vegetable garden and the yellow wall softly visible behind.` + HANDS, []],
  /* 10 */ [`Behind the small iron door, seen as if the wall were cut away: a long dark low building with iron bars on top of the cells, deep shadow; something kept hidden for a long time.` + NOBODY + TOP, []],
  /* 11 */ [`Very wide view: the small green island of Con Dao alone in the middle of the huge blue sea, the prison walls tiny on the island; a big mysterious feeling.` + NOBODY + TOP, []],
  /* 12 */ [`Close-up of the rusty iron bars of a cell grid seen from above, a thin shadow of a person underneath; a question feeling.` + NOBODY, []],
  /* 13 */ [`${DOOR}, now with the door slightly open, a thin line of light and darkness inside; inviting the viewer in.` + NOBODY, []],
  // ── Hồi 1: 1862–1940
  /* 14 */ [`1862: French sailing warships with tall masts anchored in a blue bay of Con Dao island, small boats rowing ashore, green hills behind.` + NOBODY + TOP, []],
  /* 15 */ [`Flat cartoon map: the southern coast of Vietnam on the left, a long dashed line across a wide blue sea to the small island of Con Dao on the right; only shapes, no letters.` + NOBODY, []],
  /* 16 */ [`A small rough bamboo raft tossed on big blue waves, a torn cloth sail, the island far behind; nobody on it.` + NOBODY, []],
  /* 17 */ [`Wide dark view of ${PRISON} under a heavy grey-navy sky, high walls, the sea behind; grim and silent.` + NOBODY + TOP, []],
  /* 18 */ [`1940: ${FR} supervising Vietnamese labourers building a long low concrete building inside the prison yard, iron bars stacked on the ground.` + TOP, []],
  /* 19 */ [`High view looking down into the finished building: two long rows of small square concrete cells side by side, like a grid, no roofs over the cells.` + NOBODY, []],
  /* 20 */ [`${CELL}: looking straight up from the floor at the iron bar grid that replaces the ceiling.` + NOBODY, []],
  /* 21 */ [`Side cutaway view: the cells below, the iron bar grids on top, and a narrow wooden walkway running above the grids along the whole building.` + NOBODY, []],
  /* 22 */ [`A prison guard walks on the raised walkway looking down through the bars like at animals in a zoo; below, a prisoner sits on the floor looking up.`, ["linh-gac", "tu-nhan"]],
  /* 23 */ [`${CAGE}, wide view along the walkway, long shadows of the bars.` + NOBODY + TOP, []],
  /* 24 */ [`Outside the high yellow prison wall: a closed iron gate and an empty path; from outside nothing can be seen of what is inside.` + NOBODY, []],
  /* 25 */ [`Close-up: a row of round wooden buckets full of white lime powder standing along the raised walkway above the iron bars.` + NOBODY, []],
  /* 26 */ [`The commandant standing on the walkway beside the lime buckets, smiling and miming painting a wall with a brush.`, ["chua-dao"]],
  /* 27 */ [`${CELL}: a prisoner sitting below in the shadow, looking up at the white buckets above the bars; silent.`, ["tu-nhan"]],
  // ── Hồi 2: 1970 sinh viên
  /* 28 */ [`Saigon 1970: a street of colonial shophouses and tamarind trees, a crowd of university students in white shirts marching with blank banners (no letters), police with shields in front.` + TOP, ["sinh-vien"]],
  /* 29 */ [`Police in white shirts and helmets dragging the student away by the arms; he looks back calmly; blank banners on the ground.`, ["sinh-vien"]],
  /* 30 */ [`An old grey prison transport ship on the blue sea heading toward the green island, the student behind bars at a small porthole.`, ["sinh-vien"]],
  /* 31 */ [`Heavy rain: five students in wet white shirts standing in a line under a narrow tiled eave in front of the big iron prison gate, a guard waiting; rain lines everywhere.`, ["sinh-vien", "linh-gac"]],
  /* 32 */ [`Close: the student under the eave in the rain, his eyes moving carefully, memorising the gates, the turning paths and the walls around him.`, ["sinh-vien"]],
  /* 33 */ [`Sunny morning: the big iron prison gate opening, the five thin students walking out blinking in the sunlight, the sea ahead.`, ["sinh-vien"]],
  /* 34 */ [`Portrait of the student, thinner now, standing in front of the sea, wind in his hair, a quiet determined face.` + TOP, ["sinh-vien"]],
  /* 35 */ [`At a small wooden table in Saigon at night, the student sitting with eyes closed, remembering; above his head a thought bubble showing gates and walls.`, ["sinh-vien"]],
  // ── Hồi 3: đoàn khách
  /* 36 */ [`A US airliner parked at Tan Son Nhat airport in 1970, ${DELEG} walking down the stairs in the heat.` + TOP, []],
  /* 37 */ [`The young American aide stands on a busy Saigon street with his small camera, looking around seriously.`, ["harkin"]],
  /* 38 */ [`The American interpreter with round glasses talking warmly in Vietnamese to an old street vendor, the aide listening beside him.`, ["luce", "harkin"]],
  /* 39 */ [`In a small Saigon room: the aide leans across a table, asking a question earnestly; the interpreter and the student sit facing him.`, ["harkin", "luce", "sinh-vien"]],
  /* 40 */ [`The student bending over a sheet of paper on the table, drawing with a pencil, eyes half closed, remembering.`, ["sinh-vien"]],
  /* 41 */ [`Close-up of the paper: a pencil drawing a path through the first gate, past a second gate, then turning sideways; only lines.` + HANDS, []],
  /* 42 */ [`Close-up of the paper: the pencil drawing a small square garden and a tiny door in a wall, then a firm circle around the door.` + HANDS, []],
  /* 43 */ [`${DELEG} in a hotel room in Saigon, nodding in agreement, the aide holding the folded map.`, ["harkin"]],
  /* 44 */ [`A small plane landing on a short airstrip on Con Dao island, green hills and blue sea, the yellow prison walls in the distance.` + NOBODY + TOP, []],
  /* 45 */ [`At the prison gate: the commandant in khaki with his cane greeting the American group with a big stiff smile and a handshake.`, ["chua-dao", "harkin", "luce"]],
  /* 46 */ [`A spotless prison kitchen and workshop: neat shelves, swept floors, a few healthy-looking prisoners posing at work; everything looks staged.`, []],
  /* 47 */ [`The group arrives at ${GARDEN}; the aide glances at the corner of the wall.`, ["harkin", "luce", "chua-dao"]],
  /* 48 */ [`The aide secretly compares the map in his palm with the real wall: the small iron door in the corner matches the little door on the paper.`, ["harkin"]],
  /* 49 */ [`The commandant looking at his wristwatch, pointing back toward the main gate with his cane, saying it is time to go.`, ["chua-dao"]],
  /* 50 */ [`The aide shakes his head politely and points straight at the small iron door; the interpreter beside him.`, ["harkin", "luce"]],
  /* 51 */ [`The commandant spreads his arms in front of ${DOOR}, blocking it, shaking his head with a nervous smile.`, ["chua-dao"]],
  /* 52 */ [`Close: the commandant knocks his wooden swagger cane on the iron door, 'tock tock', with comic motion marks.`, ["chua-dao"]],
  /* 53 */ [`The other side of the iron door: a guard inside hears the knock, his ears pricked, keys ringing on his belt.`, ["linh-gac"]],
  /* 54 */ [`The guard swings the small iron door open from inside, as he does every day; the commandant outside frozen in shock, the Americans stepping forward.`, ["linh-gac", "chua-dao", "harkin"]],
  /* 55 */ [`Close-up of the commandant's cane in his hand, hanging down, and the open door behind with light pouring through; irony.` + HANDS, []],
  // ── Hồi 4: dưới song sắt
  /* 56 */ [`${CAGE}: the aide and the interpreter step onto the walkway for the first time, staring down in silence.`, ["harkin", "luce"]],
  /* 57 */ [`Looking down through the iron grid: in one small cell three thin men sitting close together; in the next cell five thin women sitting close together.` + TOP, ["tu-nhan"]],
  /* 58 */ [`The interpreter kneeling on the walkway holding a cloth measuring tape over one cell, the tape short; the cell tiny.`, ["luce"]],
  /* 59 */ [`Two-part picture: on the left a tiny cell drawn with a short measuring tape; on the right a much bigger cell drawn with a long measuring tape held by a man in a suit.` + HANDS, []],
  /* 60 */ [`${CELL}: thin prisoners dragging themselves across the floor toward the bars, looking up at the visitors.`, ["tu-nhan"]],
  /* 61 */ [`Close: a thin prisoner raising an empty tin cup toward the bars above, his face pleading but dignified.`, ["tu-nhan"]],
  /* 62 */ [`Close-up of a thin ankle locked in a heavy iron shackle chained to a bar on the concrete floor.` + NOBODY, []],
  /* 63 */ [`A prisoner below pointing up at the buckets of white lime on the walkway; the aide following his finger.`, ["tu-nhan", "harkin"]],
  /* 64 */ [`A guard on the walkway tipping a bucket so white lime powder falls through the bars like snow onto the cell below; the prisoners cover their heads with their arms.`, ["linh-gac"]],
  /* 65 */ [`${CELL}: white lime dust drifting in the air, a prisoner covering his eyes with his hand.`, ["tu-nhan"]],
  /* 66 */ [`Close-up of a small tin bowl of rice mixed with grey sand grains, on the concrete floor.` + NOBODY, []],
  /* 67 */ [`${CELL}: a prisoner sitting against the wall, lips cracked, holding an empty tin can, looking at the bright sky beyond the bars.`, ["tu-nhan"]],
  /* 68 */ [`The aide on the walkway raising his small camera to his eye, taking a photo straight down through the bars, a little flash.`, ["harkin"]],
  /* 69 */ [`High wide view down the whole tiger cage building: many cells in rows, each with prisoners, men and women.` + TOP, ["tu-nhan"]],
  // ── Hồi 5: cuộn phim
  /* 70 */ [`An office in Washington in 1970: a ringing black telephone on a desk, papers flying, an anxious official in a suit.` + TOP, []],
  /* 71 */ [`An older congressman in a suit holding out his hand, demanding something; the young aide holds his camera close to his chest.`, ["harkin"]],
  /* 72 */ [`The older African-American congressman with glasses leaning close and whispering to the young aide, a hand on his shoulder.`, ["harkin"]],
  /* 73 */ [`The aide hiding a small roll of film inside his sock, looking over his shoulder.`, ["harkin"]],
  /* 74 */ [`A news stand in an American city in 1970: a big magazine with a red border on its cover (the cover is BLANK, no letters), people stopping to look, shocked.` + TOP, []],
  /* 75 */ [`A cheerful American adviser in a short-sleeved shirt smiling and waving goodbye at the prison gate, in front of him a picture-perfect scout summer camp scene in a thought bubble: tents, campfire.`, []],
  /* 76 */ [`An American family in a living room in 1970 looking at an open magazine (blank pages) in shock, the mother covering her mouth.` + TOP, []],
  /* 77 */ [`The aide alone carrying a cardboard box of his things out of an office door, calm, not regretful.`, ["harkin"]],
  // ── Hồi 6: chuồng cọp kiểu Mỹ
  /* 78 */ [`The old tiger cage building, empty, a padlock on its door, a question in the air.` + NOBODY + TOP, []],
  /* 79 */ [`A long line of prisoners being led out of the tiger cage building by guards, walking across the yard.`, ["tu-nhan", "linh-gac"]],
  /* 80 */ [`Close-up on a desk: two hands signing a contract (blank paper) next to a stack of green dollar banknotes.` + HANDS + TOP, []],
  /* 81 */ [`A construction site on Con Dao island: yellow cranes and concrete mixers, workers in hard hats building long rows of new small concrete cells.` + NOBODY, []],
  /* 82 */ [`Close-up of a thick folder stamped with a big red blank stamp mark (no letters), being closed and tied with string.` + HANDS, []],
  /* 83 */ [`A brand-new long block of small concrete cells with iron bars on top, grey and shiny, almost the same as the old tiger cages.` + NOBODY + TOP, []],
  /* 84 */ [`Very high wide view of the new camp: four long blocks, each with two rows of many tiny cells, like a giant grid.` + NOBODY, []],
  /* 85 */ [`Two-part picture: on the left the old French tiger cage building; on the right the new concrete block; the same grid of iron bars on both.` + NOBODY, []],
  // ── Kết
  /* 86 */ [`30 April – 1 May 1975: prisoners in faded clothes opening the cell doors and walking out into the sunny yard, raising their arms; a ship waiting at the pier.` + TOP, ["tu-nhan"]],
  /* 87 */ [`Close-up of the old hand-drawn map paper, a little worn, lying on a wooden table.` + NOBODY, []],
  /* 88 */ [`Two-part picture: outside the high yellow wall a curious visitor sees nothing; inside, a prisoner knows every corridor.`, ["tu-nhan"]],
  /* 89 */ [`Memory picture: the student standing under the eave in the rain, eyes moving along the walls, the rain lines glowing.`, ["sinh-vien"]],
  /* 90 */ [`The commandant's cane knocking on the iron door again, and the door swinging open by itself.` + NOBODY, []],
  /* 91 */ [`Wide view of the whole prison on the island, the small tiger cage building opened in the middle but all the other high walls still standing around it.` + NOBODY + TOP, []],
  /* 92 */ [`1995: the American, now older with grey hair, in a suit, standing quietly in front of the old tiger cages, hand on the iron railing.`, []],
  /* 93 */ [`July: the student, now an older Vietnamese man with grey hair, lighting incense at the memorial on Con Dao island, the sea behind.`, []],
  /* 94 */ [`Present day: visitors in colourful modern clothes walking through the first gate, turning sideways toward the small door by a green vegetable patch, a guide leading.` + TOP, []],
  /* 95 */ [`Evening light: the small iron door in the corner of the yellow wall standing open, the water spinach beds in front glowing green, the sea and sky orange behind.` + NOBODY, []],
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
  if (tts.length !== S.length) throw new Error(`tts ${tts.length} dòng`);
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
  jobs.push(job("s" + String(i + 1).padStart(3, "0"), S[i]));
  return s;
});
for (const n of [1, 11, 78, 83]) scenes[n - 1].titleSize = 92;

// camera accents (src/camera.py): punch, whip, shake, black
const Z = (x, y, z, t = 0) => ({ t, x, y, z });
const PUNCH = (x, y, z, shake) => ({ path: [Z(0.5, 0.5, 1), Z(x, y, z, 0.45), Z(x, y, z * 1.03, 1)], ease: "out", ...(shake ? { shake: { at: shake, dur: 0.4, amp: 0.006 } } : {}) });
const WHIP = (dir) => ({ whip: { dir, dur: 0.3 }, path: [Z(0.5, 0.5, 1.07), Z(0.5, 0.5, 1, 1)] });
const BLACK = (s) => ({ black: s, path: [Z(0.5, 0.5, 1), Z(0.5, 0.5, 1.06, 1)] });
const SHAKE = { path: [Z(0.5, 0.5, 1.05), Z(0.5, 0.5, 1, 1)], shake: { at: 0.2, dur: 0.5, amp: 0.01 } };
const TILT_DOWN = { path: [Z(0.5, 0.3, 1.25), Z(0.5, 0.7, 1.25, 1)], ease: "inout" };
const CAMERA = {
  5: PUNCH(0.5, 0.6, 1.4), 9: PUNCH(0.5, 0.5, 1.3), 14: WHIP("right"), 20: TILT_DOWN, 28: WHIP("left"), 36: WHIP("right"),
  52: SHAKE, 55: PUNCH(0.5, 0.6, 1.3), 56: BLACK(0.4), 64: SHAKE, 78: WHIP("left"), 86: BLACK(0.5),
};
// AI clips: chưa làm (chờ người dùng duyệt số clip). Cấu trúc như tập 1975: videos/v2/<id>-omni.mp4 → videos/<id>.mp4.
const CLIP_SRC = Object.fromEntries("".split(" ").filter(Boolean).map((id) => [id, "omni"]));
fs.mkdirSync(DIR + "videos", { recursive: true });
const CLIPS = [];
for (const [id, m] of Object.entries(CLIP_SRC)) if (fs.existsSync(DIR + `videos/v2/${id}-${m}.mp4`)) {
  fs.copyFileSync(DIR + `videos/v2/${id}-${m}.mp4`, DIR + `videos/${id}.mp4`); CLIPS.push(id);
}
for (const id of CLIPS) scenes[Number(id.slice(1)) - 1].video = CLIP_SRC[id];
for (const [n, c] of Object.entries(CAMERA)) if (!CLIPS.includes("s" + String(n).padStart(3, "0"))) scenes[n - 1].camera = c;

const SLUG = "nha-tu-con-dao";
const project = {
  title: "Nhà tù Côn Đảo",
  series: "Tập lẻ",
  draft: "kịch bản chốt 2026-12-15",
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
console.log(`project.json: ${scenes.length} cảnh, ${Object.keys(characters).length} nhân vật; flow-jobs.json: ${jobs.length} job`);
// BLANK cần chèn chữ sau khi có ảnh: s009/s041/s042/s048/s087 bản đồ vẽ tay (vd "CỔNG 1", "CỔNG 2", "RẼ", "VƯỜN RAU", vòng tròn quanh cửa nhỏ),
//   s074/s076 bìa và trang tạp chí Life ("LIFE"), s080 hợp đồng, s082 hồ sơ ("MẬT").
// Để trống có chủ đích: băng rôn s028 s029.
