// usage: node build-project.mjs  -> flow-jobs.json (one Flow job per scene: refs to attach + full prompt)
//        and project.json (narration + titles from kich-ban.md, image prompts below, camera accents).
// Tập lẻ "Địa đạo Củ Chi" (2026-12-15). Scene k = k-th numbered line of kich-ban.md (92 scenes; 92 = câu chào A).
// Style 2026-11-18: every image attaches ref-style-2.jpg + character sheets (uploaded as ref-<key>.jpg).
// Không có nhân vật chính, không nêu tên. 6 vai chung: characters/make-jobs.mjs.
import fs from "node:fs";
import { fileURLToPath } from "node:url";
const DIR = fileURLToPath(new URL(".", import.meta.url));

const characters = {
  "nong-dan": { name: "Nông dân Củ Chi 1948", look: "lean sunburnt southern Vietnamese farmer about 50, thin black moustache, black ba ba clothes, black-and-white checkered scarf, conical hat, barefoot, short iron hoe" },
  "du-kich-nu": { name: "Nữ du kích Củ Chi (thập niên 1960)", look: "young southern Vietnamese woman about 20, round face, black hair in a low bun, black ba ba clothes, black-and-white checkered khan ran scarf, rubber-tyre sandals" },
  "du-kich-nam": { name: "Nam du kích Củ Chi (thập niên 1960)", look: "slim young southern Vietnamese man about 25, short black hair, black ba ba clothes, black-and-white checkered khan ran scarf, rubber-tyre sandals, old rifle on his back" },
  "linh-my": { name: "Lính bộ binh Mỹ 1966", look: "tall young American soldier, olive jungle fatigues, M1 helmet with plain olive cover, M16 rifle, black boots" },
  "chuot-cong": { name: "Lính chui hầm Mỹ (\"chuột cống\")", look: "short slim young American soldier, bare head, olive T-shirt, pistol and small flashlight" },
  "ha-si-uc": { name: "Hạ sĩ công binh Úc 1966", look: "young Australian engineer, sandy blond hair, freckles, jungle-green uniform, soft bush hat, gas mask on chest" },
};

const STYLE = "Create a NEW image. Use the first attached cartoon image ONLY as the art-style reference: copy ONLY its drawing style, NEVER its content: do not copy any people, children, buildings, gates, trees or pink blossoms from it. Drawing style: a simple TV-cartoon look, big heads, simplified bodies, round white eyes with black dot pupils, bold simple eyebrows, simple line nose, simple mouth, very flat solid colours, thick uniform black outlines, no shading, no gradients, no texture, bright even light. Colours vivid and eye-catching like a bright TV cartoon (blue sky with white clouds for day scenes, fresh green trees, red-brown laterite earth, rich warm wood browns, olive green, black, cream, orange accents), strong clean contrast, no pale or washed-out areas. Night, underground and sad scenes stay flat too: flat navy sky, flat dark brown earth walls, flat yellow lamp light. ";
const CAST = "The other attached images are APPROVED character sheets: draw those characters with EXACTLY the same face, hair and clothes as in their sheets (do not copy the sheet layout or the beige background). ";
const END = " Characters large in the frame (about 60% of the frame height) unless the shot is a wide view; frame full edge to edge with period details, three depth layers. Every person has EXACTLY two arms and two hands. Historically accurate for southern Vietnam in the 1940s-1960s: no modern objects, no smartphones, no screens. No flags at all. No badges, no insignia, no rank stars, no unit patches, no numbers or markings on helicopters, trucks or bulldozers. No blood, no wounds, no gore, no dead bodies. NO pink or white blossoms anywhere: no cherry trees, no peach trees, no flowering trees, no falling petals. No old man with a grey goatee. No text, no letters, no numbers, no captions, no watermark anywhere; any sign, board, paper or map is BLANK or shows ONLY plain wavy grey lines, never letters, never fake words. Generate exactly 1 image, vertical 9:16.";
const TOP = " Keep the top quarter of the frame simple (sky, treetops, earth or darkness), room for a big title.";
const NOBODY = " Nobody in the scene: no people, no figures, no faces.";
const HANDS = " Only hands visible, no faces.";
// places & groups (constants so every scene matches)
const VILLAGE = "a southern Vietnamese village of Cu Chi in 1948: small houses with palm-leaf thatched roofs and earth floors, areca palms, coconut palms and bamboo hedges, red-brown laterite dirt paths, green rice fields beyond";
const FR = "French colonial soldiers of 1948: khaki shirts and shorts, round khaki pith helmets, bolt-action rifles";
const FOREST = "the Ho Bo woods near Cu Chi in 1966: dense tropical forest of tall green trees and tangled undergrowth on flat red-brown laterite earth";
const TUN = "inside a Cu Chi tunnel: a very narrow, low tunnel with rounded walls of red-brown laterite clay showing hoe marks, only wide enough for one crawling person";
const US = "American soldiers of 1966: olive jungle fatigues, M1 helmets with plain olive covers, M16 rifles";
const AU = "Australian soldiers of 1966: jungle-green uniforms, soft bush hats";
const BASE = "the big American base at Cu Chi in 1966: flat cleared red-brown earth, rows of olive army tents and tin-roofed wooden huts, sandbag bunkers, a tall wooden watchtower, several rows of coiled barbed wire fences, a long airstrip";
const CHINOOK = "big olive-drab CH-47 Chinook twin-rotor transport helicopters (long fuselage, one rotor at each end), no markings";
const PLOW = "huge yellow-and-olive armoured bulldozers with a giant sharp front blade (Rome plows)";
const BENSUC = "Ben Suc, a large Vietnamese village on the bank of the Saigon River in 1967: thatched and tiled houses, fruit gardens, coconut palms, wooden boats at the river bank";
const OUTLINE = "seen as a cutaway cross-section of the earth (like a school diagram drawn in flat cartoon style): the green surface with trees and houses on top, red-brown earth below";

// [image prompt, characters[]] in script order (92 scenes)
const S = [
  // ── Hook
  /* 1 */ [`Wide high view: a long column of ${US} and ${AU} marching into ${FOREST}, helicopters in the sky behind, morning light; the soldiers look confident.` + TOP, ["linh-my"]],
  /* 2 */ [`An American soldier holding a big German shepherd tracker dog on a leash; the dog sniffs the red earth, nose down, ears up; ${FOREST} behind.`, ["linh-my"]],
  /* 3 */ [`American soldiers next to a hole in the ground: one holds a grey canister giving off thick white smoke into the hole, another runs a canvas hose from a small petrol water pump into the hole; ${FOREST}.`, ["linh-my"]],
  /* 4 */ [`Low angle: a row of ${PLOW} rolling forward on red earth, pushing down trees, clouds of red dust; tiny soldiers walking beside them for scale.` + TOP, []],
  /* 5 */ [`Wide view: big grey bombers flying high in a blue sky in a row, many small black bombs falling toward a green forest far below, puffs of explosions on the horizon.` + NOBODY, []],
  /* 6 */ [`Close-up on the ground: a simple short iron hoe, a woven bamboo basket full of red-brown earth and two bare work-worn hands resting on the hoe handle, red earth all around.` + HANDS, []],
  /* 7 */ [`An American soldier standing on red earth in the forest, looking down at a small hole in the ground with a smug confident smile, rifle on his shoulder.`, ["linh-my"]],
  /* 8 */ [`Night: shadowy figures of Vietnamese sappers in black clothes crawling under coiled barbed wire at the edge of ${BASE}, a searchlight beam sweeping the dark sky; tension.` + TOP, []],
  /* 9 */ [`Night: ${CHINOOK} standing in a row on the airstrip, the nearest ones bursting into big orange flames and black smoke, sparks flying; no people visible.` + NOBODY, []],
  /* 10 */ [`Split image: top half shows American helicopters, bulldozers and tracker dogs on the surface in daylight; bottom half, ${OUTLINE}, shows thin dark tunnels winding through the red earth like roots; a big question feeling.` + TOP, []],
  /* 11 */ [`A small dark square tunnel opening in red earth, half covered with dry leaves, a wooden trapdoor lid lifted slightly; warm lamp light glowing from inside; inviting and mysterious.` + NOBODY, []],
  // ── Hồi 1: 1948
  /* 12 */ [`Wide establishing view of ${VILLAGE}, peaceful morning, a winding red dirt road; far on the horizon a hint of a distant town under a blue sky.` + NOBODY + TOP, []],
  /* 13 */ [`${FR} marching into the village and kicking open a bamboo gate; in the foreground the middle-aged farmer from the character sheet (about 50, thin moustache, black ba ba, checkered scarf) pulls a wooden lid over a hole in the floor of his hut, looking back over his shoulder. No boy, no child in the foreground.`, ["nong-dan"]],
  /* 14 */ [`Inside a thatched hut: the farmer lifts a woven bamboo mat on the earth floor to show a tiny hidden pit under it, just big enough for a few people; a clay water jar and a bed nearby.`, ["nong-dan"]],
  /* 15 */ [`${OUTLINE}: two neighbouring thatched houses on top, under each a small hidden pit, and the farmer digging a narrow passage between the two pits with a hoe, lit by a small oil lamp.`, ["nong-dan"]],
  /* 16 */ [`${OUTLINE}, wide: three small villages with thatched houses and palm trees on the surface, and thin tunnel lines joining under them into one long network.` + NOBODY, []],
  /* 17 */ [`Underground, lamp light: the farmer digs into a red clay wall with a short hoe while a young villager behind him fills a woven bamboo basket with the earth.`, ["nong-dan"]],
  /* 18 */ [`Close-up: a lump of red-brown laterite earth in a hand, showing small dark iron-rich grains and sticky clay; the tunnel wall behind with hoe marks.` + HANDS, []],
  /* 19 */ [`Two-part picture: on the left a hoe biting easily into damp red clay; on the right the same clay dried, a hammer bouncing off it with a little spark, like hitting concrete.` + HANDS, []],
  /* 20 */ [`${OUTLINE}: a bomb exploding on the surface with a big flat orange blast, and just below a small tunnel stays whole, its round walls intact, a little dust falling inside.` + NOBODY, []],
  /* 21 */ [`Underground, warm lamp light: the farmer, now older, sits in a finished tunnel room, gently touching the smooth wall, proud and quiet; old tools hang on a peg.`, ["nong-dan"]],
  // ── Hồi 2: thành phố dưới đất
  /* 22 */ [`${OUTLINE}, big clear diagram: three levels of tunnels stacked one above the other, joined by small vertical shafts and trapdoors, small figures crawling in them; every person wears black ba ba peasant clothes and a checkered scarf, NO green uniforms, NO helmets, NO caps.` + TOP, ["du-kich-nam"]],
  /* 23 */ [`The top tunnel level: the young male guerrilla crouches by a small firing hole near the surface, rifle ready, a slit of daylight above him.`, ["du-kich-nam"]],
  /* 24 */ [`The middle level: a small earthen room lit by an oil lamp, a wounded young man lying on a bamboo mat with a bandaged arm, the woman guerrilla giving him water from a bowl.`, ["du-kich-nu"]],
  /* 25 */ [`The deepest level: a very deep narrow shaft going down into darkness, a bamboo ladder, the woman guerrilla climbing down with a lamp, the earth walls very thick.`, ["du-kich-nu"]],
  /* 26 */ [`Underground rooms in a row, cutaway view: a command room with a wooden table and a hand-drawn map (no letters), a storeroom with rifles and ammunition boxes, a small first-aid room with bottles and bandages.`, ["du-kich-nam"]],
  /* 27 */ [`Aerial flat cartoon view of the Cu Chi countryside with a red dashed line of tunnels winding on and on across fields, villages and forests to the horizon.` + NOBODY + TOP, []],
  /* 28 */ [`Close-up: the woman guerrilla's hands holding a short hoe, digging one more scoop of red earth in lamp light, her face focused and patient.`, ["du-kich-nu"]],
  /* 29 */ [`Inside a tunnel: the young guerrilla lies resting, breathing fresh air that comes down a thin bamboo pipe from the surface; a thin beam of light through the pipe.`, ["du-kich-nam"]],
  /* 30 */ [`On the surface in the forest: an ordinary-looking reddish termite mound among the trees, and in a cutaway a thin air pipe hidden inside it going down to a tunnel.` + NOBODY + TOP, []],
  /* 31 */ [`Underground kitchen: the woman guerrilla cooks rice on a clay stove; the smoke goes into a long low earthen channel with several small chambers, and far away on the surface it comes out as faint thin mist over the grass.`, ["du-kich-nu"]],
  /* 32 */ [`A small heap of woven bamboo baskets full of red earth piled in a tunnel, more baskets stacked behind, lamp light; a big curious feeling: where does all this earth go?` + NOBODY + TOP, []],
  // ── Hồi 3: 1966
  /* 33 */ [`Helicopters landing in a forest clearing, ${US} and ${AU} jumping out and spreading into ${FOREST}, red dust swirling.` + TOP, ["linh-my"]],
  /* 34 */ [`An American soldier stands on the forest floor scratching his helmet, looking around, puzzled; under his boots, ${OUTLINE}, a tunnel runs right beneath him.`, ["linh-my"]],
  /* 35 */ [`Close-up of the forest floor: a small square wooden trapdoor only one person wide, perfectly covered with dry brown leaves and twigs, almost invisible.` + NOBODY, []],
  /* 36 */ [`${OUTLINE}: on the surface soldiers pump water from a hose into a hole; below, the water just spreads thinly into a long winding tunnel and soaks into the earth, nowhere near filling it.`, ["linh-my"]],
  /* 37 */ [`A soldier wearing a gas mask drops a smoking grey canister into a tunnel opening, thick white smoke curling out around him.`, ["linh-my"]],
  /* 38 */ [`A German shepherd tracker dog with its nose at a termite mound, an American soldier holding the leash and leaning in, hopeful.`, ["linh-my"]],
  /* 39 */ [`At night by a termite mound: the woman guerrilla carefully places a bar of soap and a folded olive American army shirt next to the air hole, looking around quietly.`, ["du-kich-nu"]],
  /* 40 */ [`Daytime: the tracker dog sniffs the soap and the olive shirt next to the termite mound, wags its tail happily and walks away; the handler shrugs.`, ["linh-my"]],
  /* 41 */ [`An American officer points down at a tunnel entrance; a small soldier next to it swallows hard, looking down into the dark hole.`, ["chuot-cong", "linh-my"]],
  /* 42 */ [`The small tunnel-rat soldier squeezing head first into a narrow tunnel opening, only his upper body inside, his boots sticking out, flashlight beam ahead.` + TOP, ["chuot-cong"]],
  /* 43 */ [`Full-body view: the small tunnel-rat soldier stands ready beside a tunnel hole holding only a pistol and a small flashlight, much smaller than the big soldiers around him.`, ["chuot-cong", "linh-my"]],
  /* 44 */ [`${TUN}: the tunnel-rat soldier crawling on his elbows in the dark, sweat on his face, the flashlight beam lighting a short stretch of red clay ahead.`, ["chuot-cong"]],
  /* 45 */ [`${TUN}: a sharp blind turn ahead lit by the flashlight, total darkness beyond the corner; the soldier freezes, eyes wide.`, ["chuot-cong"]],
  // ── Hồi 4: người không trở lên
  /* 46 */ [`The Australian engineer corporal pulls his gas mask over his face and lowers himself into a tunnel opening in the forest, other ${AU} watching.`, ["ha-si-uc"]],
  /* 47 */ [`${TUN}: the tunnel narrows; the Australian corporal is stuck, shoulders pressed between the clay walls, struggling.`, ["ha-si-uc"]],
  /* 48 */ [`${TUN}: close-up of the Australian corporal twisting to get free, his rubber gas mask slipping off his face and hanging loose.`, ["ha-si-uc"]],
  /* 49 */ [`${TUN}: thick white smoke filling the narrow tunnel, rolling toward the camera, the flashlight beam blurred in the smoke; no face visible.` + NOBODY, []],
  /* 50 */ [`At the tunnel opening: another young Australian soldier climbing down into the hole again, exhausted, sweat on his face, comrades holding a rope.`, []],
  /* 51 */ [`At the tunnel opening in the forest, ONLY Australian soldiers in jungle-green uniforms and soft bush hats: an Australian officer grips the shoulder of the exhausted rescuer and pulls him back out; the rescuer looks back down into the hole, heartbroken. No Vietnamese people, no civilians, no conical hats in this scene.`, []],
  /* 52 */ [`The empty tunnel opening in the forest, a lone flashlight lying switched on at the edge, its beam pointing into the dark hole; quiet, grey light.` + NOBODY, []],
  /* 53 */ [`Wide, sombre view: dusk over the forest of Cu Chi, the red earth with several dark tunnel openings, long shadows; nobody there.` + NOBODY, []],
  /* 54 */ [`A rubber gas mask lying abandoned beside a smoke canister at the edge of a tunnel opening, a thin wisp of smoke still curling up.` + NOBODY, []],
  /* 55 */ [`Inside an army tent: tall stacks of captured papers and documents (blank pages) piled on folding tables, a soldier sorting them, piles everywhere.`, ["linh-my"]],
  /* 56 */ [`${OUTLINE}: a short section of tunnel collapsed and blown in on the left, but on the right the long network continues untouched far into the distance.` + NOBODY, []],
  // ── Hồi 5: căn cứ trên đầu
  /* 57 */ [`Wide aerial view of ${BASE}, ${CHINOOK} on the airstrip, a big blank wooden sign at the main gate.` + NOBODY + TOP, []],
  /* 58 */ [`Close view of the base perimeter: several rows of coiled barbed wire, a sandbag bunker, a watchtower with a soldier, helicopters landing behind.`, ["linh-my"]],
  /* 59 */ [`${OUTLINE}: the American base with tents and helicopters on the surface, and right beneath its edge the old tunnels still running through the red earth.` + NOBODY, []],
  /* 60 */ [`Daytime in the base: American soldiers walking between tents carrying crates, one drinking from a canteen, relaxed.`, ["linh-my"]],
  /* 61 */ [`${OUTLINE}: soldiers' boots walking on the surface at the top, and a few metres below the young guerrilla crawling quietly through a tunnel, looking up.`, ["du-kich-nam"]],
  /* 62 */ [`A comic metaphor scene: a hunter in a pith helmet pitching his tent right on top of a burrow, while below in a cutaway a clever little mole family looks up at the tent pegs.` + NOBODY, []],
  // ── Hồi 6: 1967
  /* 63 */ [`An American general's planning tent: officers lean over a table map (no letters), one draws a big circle with a red marker; serious faces.` + TOP, ["linh-my"]],
  /* 64 */ [`Low angle: a line of ${PLOW} advancing over a forest, trees falling, red earth churned up behind them.` + NOBODY, []],
  /* 65 */ [`Wide view of ${BENSUC} on a calm morning, the wide brown Saigon River in the foreground, helicopters appearing far in the sky.` + TOP, []],
  /* 66 */ [`Villagers of Ben Suc, old people, women and children with bundles and baskets, being made to climb onto army trucks and boats by soldiers; sad faces, a child holding a chicken.`, ["linh-my"]],
  /* 67 */ [`Ben Suc flattened: bulldozers pushing down thatched houses and fruit trees, only broken posts and churned earth left.` + NOBODY, []],
  /* 68 */ [`${OUTLINE}: soldiers placing crates of explosives into tunnel openings under the ruined village, wires running back.`, ["linh-my"]],
  /* 69 */ [`Wide: a forest being scraped bare by many ${PLOW} working side by side, leaving a huge empty field of red earth.` + NOBODY, []],
  /* 70 */ [`Close-up of a military map (no letters) on a table: a village symbol crossed out with a thick red X, an officer's hand with a marker.` + HANDS, []],
  /* 71 */ [`The empty red-earth plain where Ben Suc stood, a single broken house post standing, the river behind; silence.` + NOBODY, []],
  /* 72 */ [`${OUTLINE}, very wide: one small flattened patch on the surface, but under the whole landscape of villages and forests the tunnel network spreads on and on in every direction.` + NOBODY, []],
  /* 73 */ [`Two-part picture: on the left one flattened village; on the right a vast green countryside with many villages and palm trees stretching to the horizon.` + NOBODY, []],
  // ── Hồi 7: 1969
  /* 74 */ [`Night, before dawn: ${BASE} under a dark navy sky, searchlights, the outline of ${CHINOOK} on the airstrip.` + NOBODY + TOP, []],
  /* 75 */ [`Night: the base lit by flat yellow lamps and floodlights, a bored sentry yawning in the watchtower.`, ["linh-my"]],
  /* 76 */ [`Night: Vietnamese sappers in black shorts, faces smeared dark, cutting through barbed wire with cutters and slipping toward the airstrip, low to the ground.`, []],
  /* 77 */ [`Night: close-up of hands placing a small canvas satchel charge under the belly of a Chinook helicopter.` + HANDS, []],
  /* 78 */ [`Dawn: a row of burnt-out ${CHINOOK} on the airstrip, black skeletons, smoke still rising; American soldiers standing in shock with hands on their helmets.` + TOP, ["linh-my"]],
  /* 79 */ [`Just outside the barbed wire at dawn: tall grass and a quiet termite mound, and in a cutaway the guerrilla resting in a tunnel just below.`, ["du-kich-nam"]],
  /* 80 */ [`Army trucks and helicopters leaving the base, tents being taken down, empty sandbag bunkers left behind.` + NOBODY, []],
  // ── Kết
  /* 81 */ [`${OUTLINE}, summary picture: helicopters, bulldozers, dogs and bombers on top; the calm tunnel network with small figures below.` + TOP, []],
  /* 82 */ [`Close-up of a dry red laterite tunnel wall, hard as concrete, a shell fragment bouncing off it.` + NOBODY, []],
  /* 83 */ [`Collage in one flat picture: a termite mound with a hidden air pipe, a bar of soap and an olive shirt, a leaf-covered trapdoor, a clay stove; the woman guerrilla smiling in the middle.`, ["du-kich-nu"]],
  /* 84 */ [`${OUTLINE}: a row of villages on the surface with families and houses, and under each house a tunnel, all joined together into one network.` + NOBODY, []],
  /* 85 */ [`Split: on the surface a metal detector and a soldier finding a trapdoor; below, villagers' hands holding hoes and baskets, the people who dug it.`, ["linh-my"]],
  /* 86 */ [`The heap of woven bamboo baskets full of red earth again, now carried out of a tunnel at night by the woman guerrilla.`, ["du-kich-nu"]],
  /* 87 */ [`Night: villagers emptying baskets of red earth into a big round bomb crater, smoothing it flat.`, ["du-kich-nu", "nong-dan"]],
  /* 88 */ [`Daylight: the bomb crater now filled and flat, grass growing on it, nothing to see; an American patrol walking past without noticing.` + TOP, ["linh-my"]],
  /* 89 */ [`Present day: visitors from many countries in colourful modern clothes bending and crawling through a short lit tunnel section, smiling; a guide in a green shirt.`, []],
  /* 90 */ [`Present day: the entrance of the Cu Chi tunnels memorial site, green trees, a big BLANK wooden sign above the entrance, visitors walking in.` + TOP, []],
  /* 91 */ [`Close-up: one old woven bamboo basket with a little red earth, resting alone on the red ground in soft evening light, a hoe beside it.` + NOBODY, []],
  /* 92 */ [`The small dark square tunnel opening from the start, with the wooden trapdoor lid gently closing, warm lamp light glowing through the gap, evening forest around it.` + NOBODY, []],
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
for (const n of [1, 10]) scenes[n - 1].titleSize = 92;

// camera accents (src/camera.py): punch, whip, shake, black
const Z = (x, y, z, t = 0) => ({ t, x, y, z });
const PUNCH = (x, y, z, shake) => ({ path: [Z(0.5, 0.5, 1), Z(x, y, z, 0.45), Z(x, y, z * 1.03, 1)], ease: "out", ...(shake ? { shake: { at: shake, dur: 0.4, amp: 0.006 } } : {}) });
const WHIP = (dir) => ({ whip: { dir, dur: 0.3 }, path: [Z(0.5, 0.5, 1.07), Z(0.5, 0.5, 1, 1)] });
const BLACK = (s) => ({ black: s, path: [Z(0.5, 0.5, 1), Z(0.5, 0.5, 1.06, 1)] });
const SHAKE = { path: [Z(0.5, 0.5, 1.05), Z(0.5, 0.5, 1, 1)], shake: { at: 0.2, dur: 0.5, amp: 0.01 } };
const TILT_DOWN = { path: [Z(0.5, 0.3, 1.25), Z(0.5, 0.7, 1.25, 1)], ease: "inout" };
const CAMERA = {
  6: PUNCH(0.5, 0.6, 1.35), 12: WHIP("right"), 20: SHAKE, 22: TILT_DOWN, 30: PUNCH(0.5, 0.55, 1.4), 33: WHIP("left"),
  52: BLACK(0.5), 57: WHIP("right"), 63: WHIP("left"), 74: BLACK(0.4), 88: PUNCH(0.5, 0.6, 1.3),
};
// AI clips Omni 1.2 Flash 4 s (2026-12-15, videos/v2/mk.mjs → omni-prompts.json, .playwright-mcp/omni-batch-cuchi.js). Gốc videos/v2/<id>-omni.mp4 → videos/<id>.mp4. Cảnh có clip bỏ camera nhấn.
const CLIP_SRC = { ...Object.fromEntries("s003 s004 s009 s011 s020 s029 s037 s044 s049 s054 s092".split(" ").map((id) => [id, "omni"])), s001: "noi" };
// s001 = s001-omni + s001b-omni (khung cuối s001 làm khung đầu s001b) nối thành s001-noi.mp4 (8 s) vì câu 1 dài 5,1 s.
fs.mkdirSync(DIR + "videos", { recursive: true });
const CLIPS = [];
for (const [id, m] of Object.entries(CLIP_SRC)) if (fs.existsSync(DIR + `videos/v2/${id}-${m}.mp4`)) {
  fs.copyFileSync(DIR + `videos/v2/${id}-${m}.mp4`, DIR + `videos/${id}.mp4`); CLIPS.push(id);
}
for (const id of CLIPS) scenes[Number(id.slice(1)) - 1].video = CLIP_SRC[id];
for (const [n, c] of Object.entries(CAMERA)) if (!CLIPS.includes("s" + String(n).padStart(3, "0"))) scenes[n - 1].camera = c;

const SLUG = "dia-dao-cu-chi";
const project = {
  title: "Địa đạo Củ Chi",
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
// BLANK cần chèn chữ sau khi có ảnh: s057 biển cổng căn cứ ("CĂN CỨ CỦ CHI"), s090 biển khu di tích ("ĐỊA ĐẠO CỦ CHI").
// Để trống có chủ đích: tài liệu s055, bản đồ s026 s063 s070.
