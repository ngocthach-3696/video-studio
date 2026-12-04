// usage: node build-project.mjs  -> project.json (narration + titles from kich-ban.md, image prompts below)
//        and flow-jobs.json (one Flow job per scene: refs to attach + full prompt).
// Series Võ Nguyên Giáp, tập 2 (9–10/1950). Scene k = k-th numbered line of kich-ban.md = line k of tts-ngat-nhip.txt (102 scenes).
// Style 2026-11-18: every image attaches ref-style-2.jpg + approved character sheets (uploaded as ref-<key>.jpg).
// New sheets (characters/make-jobs.mjs): giap-1950 (face from ep. 1 vo-nguyen-giap.jpg), bac-1950 (face from bac-1945.jpg),
// la-van-cau, lepage, charton, carpentier. Bàn tay bốn ngón (Bác) = xương sống: s008, s046–048, s069, s084, s094, s099.
import fs from "node:fs";
import { fileURLToPath } from "node:url";
const DIR = fileURLToPath(new URL(".", import.meta.url));

const characters = {
  "giap-1950": { name: "Võ Nguyên Giáp 1950 (Tổng tư lệnh)", look: "Vietnamese man about 39, wavy black hair parted to the side, plain olive-green army jacket with four pockets and no insignia, olive trousers, bare head" },
  "bac-1950": { name: "Hồ Chí Minh 1950 (ra trận)", look: "very thin Vietnamese man about 60, thin grey goatee and thin mustache, short grey hair, faded olive-khaki short jacket, brown trousers rolled up to the knees, olive pith helmet, a bamboo walking stick" },
  "la-van-cau": { name: "La Văn Cầu", look: "young Tay soldier about 18, round boyish face, short black hair, faded olive-green uniform, woven helmet with leaf camouflage, rubber sandals, a cloth-wrapped satchel charge" },
  "lepage": { name: "Lơ Pa-giơ (Le Page)", look: "thin French lieutenant-colonel about 45, long tired face, small grey mustache, khaki colonial uniform, khaki kepi, binoculars" },
  "charton": { name: "Sác-tông (Charton)", look: "stocky French Foreign Legion lieutenant-colonel about 45, square jaw, bushy dark eyebrows, white Legion kepi, khaki shirt with rolled sleeves, a walking cane" },
  "carpentier": { name: "Các-păng-chi-ê (Carpentier)", look: "French general about 55, grey hair, heavy jowls, neat beige general's uniform with plain gold buttons, a kepi with a plain gold band, no medals" },
};
const REVERED = ["giap-1950", "bac-1950", "la-van-cau"];

const STYLE = "Create a NEW image. Use the first attached cartoon image ONLY as the art-style reference: copy ONLY its drawing style, NEVER its content: do not copy any people, children, buildings, gates, trees or pink blossoms from it. Drawing style: a simple TV-cartoon look, big heads, simplified bodies, round white eyes with black dot pupils, bold simple eyebrows, simple line nose, simple mouth, very flat solid colours, thick uniform black outlines, no shading, no gradients, no texture, bright even light. Colours vivid and eye-catching like a bright TV cartoon (blue sky with white clouds for day scenes, fresh green mountains, grey limestone, rich warm wood browns, olive green, khaki, pink/orange accents, pure black), strong clean contrast, no pale or washed-out areas. Night and sad scenes stay flat too: flat navy sky, flat yellow lamp light, flat white moonlight. ";
const CAST = "The other attached images are APPROVED character sheets: draw those characters with EXACTLY the same face, hair and clothes as in their sheets (do not copy the sheet layout or the beige background). ";
const RESPECT = " Revered Vietnamese figures (the man with wavy hair parted to the side, the thin old man with the grey goatee, the young soldier with the round boyish face): draw their faces clearly and recognisably like their sheets, calm and dignified, mouth closed unless speaking, no sweat drops, no silly or comic faces.";
const END = " Characters large in the frame (about 60% of the frame height) unless the shot is a wide view; frame full edge to edge with period details, three depth layers. Every person has EXACTLY two arms and two hands. Historically accurate for the Vietnam-China border region in 1950: no modern objects. No flags at all, EXCEPT the Vietnamese red flag with one yellow five-pointed star when the prompt asks for it; never draw a French flag. No badges, no insignia, no rank stars. No blood, no wounds, no gore, no dead bodies. NO pink or white blossoms anywhere: no cherry trees, no peach trees, no flowering trees, no falling petals. No text, no letters, no numbers, no captions, no watermark anywhere; any sign, board, paper, telegram, book page or map is BLANK or shows ONLY plain wavy grey lines, never letters, never fake words. Generate exactly 1 image, vertical 9:16.";
const TOP = " Keep the top quarter of the frame simple (sky, plain wall, mist or darkness), room for a big title.";
const NOBAC = " No old man with a grey goatee in this scene (President Ho Chi Minh is NOT here); the Vietnamese officers are all young or middle-aged.";
const NOBODY = " Nobody in the scene: no people, no figures, no faces.";
const HANDS = " Only hands visible, no faces.";
// people & places (constants so every scene matches)
const VN = "Vietnamese People's Army soldiers of 1950: faded olive-green cotton uniforms, round woven helmets covered with olive cloth and green leaf camouflage, rubber-tyre sandals, cloth ammunition belts, old rifles";
const LEG = "French Foreign Legion soldiers of 1950: khaki shirts and trousers, white kepis or wide khaki bush hats, rifles, heavy packs";
const DANCONG = "Vietnamese porters of 1950 (Tay, Nung and Kinh villagers): indigo or brown peasant clothes, conical hats or indigo head scarves, carrying rice in bamboo baskets on shoulder poles and on bicycles";
const DK = "the French fortified post of Dong Khe: on a low hill a square old stone fort with thick walls, around it several concrete blockhouses with narrow black gun slits, rings of barbed wire and sharpened bamboo fences, a small town of tiled houses along a dirt road below, steep grey limestone peaks and green jungle all around";
const CB = "Cao Bang town in 1950: an old stone citadel and a fort on a hill, colonial houses with tiled roofs, squeezed inside a bend between two green rivers, blockhouses on the surrounding hills, limestone mountains behind";
const RC4 = "Route 4: a narrow winding dirt road squeezed between steep grey limestone cliffs and dense green jungle, deep gorges below";
const HQ = "a hidden Vietnamese campaign headquarters in the jungle: a bamboo hut with a leaf roof, a long bamboo table covered with a big hand-drawn map (only lines, no letters), a field telephone, an oil lamp";
const MAP = "a flat cartoon map of the Vietnam-China border region (plain beige land, green mountains drawn as little peaks, no letters): a thin road (Route 4) runs from Cao Bang in the north down to Lang Son in the south, with small fort icons along it";

// [image prompt, characters[]] in script order (102 scenes)
const S = [
  // ── Hook
  /* 1 */ [`Wide view: ${CB} seen from a mountain ridge at autumn sunrise; in the foreground the backs of a few ${VN} lying in the grass, looking at the town.` + TOP, []],
  /* 2 */ [`Close-up: a Vietnamese 1950 mountain gun with its barrel pointing AWAY from a distant town on the horizon, aimed at the side instead; gunners' hands turning the wheel; grey limestone peaks.` + HANDS + TOP, []],
  /* 3 */ [`Wide view of ${DK}, small and alone in the middle of huge mountains, seen from far away, morning mist.` + TOP + NOBODY, []],
  /* 4 */ [`${CB}: a long column of ${LEG} and trucks leaving through the town gate, while black smoke rises from a pile of wrecked cannons and broken trucks in the yard behind them.` + TOP, []],
  /* 5 */ [`Top view: a long thin column of tiny ${LEG} winding along ${RC4} into a deep closed valley surrounded by high limestone walls (the Coc Xa gorge), shadows over the valley.` + TOP, []],
  /* 6 */ [`A huge pile of captured French rifles, helmets, mortars and ammunition boxes in a jungle clearing, and a long line of French prisoners walking with hands on their heads, guarded by ${VN}.` + TOP, []],
  /* 7 */ [`A busy mountain trail: ${DANCONG}, all moving in one direction toward a wooden signpost with a BLANK arrow board pointing north to Cao Bang; rice sacks stacked by the path.`, []],
  /* 8 */ [`Close-up: the thin old man with the grey goatee raises one hand showing four fingers, in a bamboo hut with lamp light; calm wise eyes.` + TOP, ["bac-1950"]],
  /* 9 */ [`Extreme close-up of an old thin hand raised with four fingers; the little finger (the fourth) is glowing softly, the others plain; dark warm background.` + HANDS, []],
  /* 10 */ [`${MAP}: two glowing points, a big fortress icon at Cao Bang and a small fort icon at Dong Khe further south, a big question-mark-shaped red dotted line between them (no letters).` + TOP + NOBODY, []],
  /* 11 */ [`The man with wavy hair parted to the side stands at the edge of a jungle ridge, looking out over endless limestone mountains in autumn, binoculars hanging on his chest, wind in his hair.`, ["giap-1950"]],
  // ── Hồi 1 – Con đường chỉ đi một lần
  /* 12 */ [`${MAP}, seen at an angle like a board game: the road drawn as a thick dusty line, the fort icons along it like small grey blocks.` + TOP + NOBODY, []],
  /* 13 */ [`Visual metaphor: along ${RC4} a chain of five small French blockhouses, linked one to the next by a heavy iron chain with padlocks.` + NOBODY, []],
  /* 14 */ [`Visual metaphor: a green mountain valley full of Tay stilt-house villages enclosed by that heavy iron chain with padlocks; on the other side of the chain, beyond the mountains, a road leading away; villagers look at the chain.`, []],
  /* 15 */ [`Two ${LEG} sit on sandbags at a roadside blockhouse on ${RC4}, smoking, one tells something grim to the other who looks nervous; a lonely road sign post (BLANK) beside them; dusk.`, []],
  /* 16 */ [`May 1950: ${VN} run up the hill and plant the red flag with one yellow star on the wall of ${DK}, cheering.` + TOP, []],
  /* 17 */ [`The sky above ${DK}: dozens of white parachutes of French paratroopers floating down onto the fort; on the ground the Vietnamese red flag is gone.`, []],
  /* 18 */ [`Split picture: on the left the young man with wavy hair in an off-white short shirt in the 1944 forest with a handful of fighters; on the right the same man in 1950, in an olive army jacket, in front of long ranks of soldiers.`, ["giap-1950"]],
  /* 19 */ [`Inside ${HQ}: several cadres around the map table, one finger points at a big fortress drawn at the top of the map (Cao Bang); the man with wavy hair parted to the side listens.`, ["giap-1950"]],
  // ── Hồi 2 – Đêm mưa trinh sát
  /* 20 */ [`Evening, the edge of the jungle: the man with wavy hair parted to the side puts on a straw raincoat and sets off with five companions (a photographer with a camera, a writer with a notebook, two officers, a guide) on a mountain trail; heavy clouds.` + TOP, ["giap-1950"]],
  /* 21 */ [`Night in the rain, flat navy darkness and white rain lines: the group wades knee-deep through a mountain stream holding on to each other, a torch just went out with a little smoke; the man with wavy hair parted to the side in front.`, ["giap-1950"]],
  /* 22 */ [`Night, an abandoned Tay stilt house with a broken roof: the soaked group sleeps on the bamboo floor, clothes hanging to dry, water dripping; the man with wavy hair parted to the side sits awake, hugging his knees.`, ["giap-1950"]],
  /* 23 */ [`Dawn on a mountain top: the man with wavy hair parted to the side lies in the grass looking through binoculars; far below, ${CB}.`, ["giap-1950"]],
  /* 24 */ [`Binocular view (a black double-circle mask): ${CB} in detail, many blockhouses and a stone citadel; fifteen small red circles drawn around the positions like counting marks.` + NOBODY, []],
  /* 25 */ [`High view: ${CB}, the two rivers clearly wrapping around the town like a moat, wide and deep, bridges guarded by blockhouses.` + NOBODY, []],
  /* 26 */ [`Thought-bubble picture: the man with wavy hair parted to the side on the mountain top, thinking; above his head a big cloud bubble shows ancient Asian soldiers with ladders failing to climb a huge high city wall.`, ["giap-1950"]],
  /* 27 */ [`Young ${VN} training in a jungle clearing, crawling under a rope and attacking a small bamboo model of a bunker; a big real stone fort in the background looks huge compared to them.`, []],
  /* 28 */ [`Close-up: the man with wavy hair parted to the side clenches a fist on a rock, serious determined face, the town far below him.`, ["giap-1950"]],
  /* 29 */ [`Close-up: the man's finger moves on a hand-drawn map (no letters) away from a big fortress icon and stops on a small fort icon further south, tapping it firmly.` + HANDS, []],
  // ── Hồi 3 – Đổi kế hoạch
  /* 30 */ [`Inside ${HQ}: the man with wavy hair parted to the side stands at the map table while several officers look at him in surprise, eyebrows raised.`, ["giap-1950"]],
  /* 31 */ [`A jungle depot facing north: stacked rice sacks under leaf roofs, a field hospital hut with stretchers, ${DANCONG} unloading; a wooden arrow sign (BLANK) pointing toward Cao Bang.`, []],
  /* 32 */ [`Inside ${HQ}: an officer in olive uniform argues, both hands open, worried face; the man with wavy hair parted to the side listens calmly with arms crossed.`, ["giap-1950"]],
  /* 33 */ [`Hundreds of ${DANCONG} with hoes and shovels cut a new narrow road through the jungle and along a mountain slope, carrying stones, felling trees.`, []],
  /* 34 */ [`Night inside ${HQ}: a radio operator taps a Morse key, the man with wavy hair parted to the side stands beside him holding a short telegram paper (only wavy lines).`, ["giap-1950"]],
  /* 35 */ [`Close-up: a hand holds a telegram slip (only wavy lines) with a small check mark ✓ drawn in red pencil; lamp light, the map behind.` + HANDS + TOP, []],
  /* 36 */ [`Visual metaphor: a big wooden door bolt (a sliding latch) whose bolt is a small fort with its blockhouses; on the left end a big door shaped like a fortress town, on the right another town; the bolt holds them together.` + NOBODY + TOP, []],
  /* 37 */ [`Visual metaphor: the fortress town of Cao Bang drawn as a lonely island in the middle of a sea of green jungle, cut off from everything, a few tiny planes circling above.` + NOBODY, []],
  /* 38 */ [`A French fort split into two paths: one path shows soldiers marching out to rescue, the other shows soldiers running away with packs; both paths lead into the dark jungle.` + NOBODY.replace("no people, no figures, no faces", "only tiny distant silhouettes, no faces"), []],
  /* 39 */ [`${LEG} with heavy packs leave the safety of a concrete blockhouse and step one by one into a dark narrow jungle path, looking around nervously.`, []],
  /* 40 */ [`Deep jungle on a limestone slope: ${VN} hidden everywhere, camouflaged with leaves, only their eyes visible between the leaves, watching a path below; they look at home and relaxed.`, []],
  /* 41 */ [`Night, a bamboo hut: the man with wavy hair parted to the side writes in a small notebook by an oil lamp, thoughtful, careful.`, ["giap-1950"]],
  // ── Hồi 4 – Bác ra trận
  /* 42 */ [`A jungle trail: the thin old man with the grey goatee, in a pith helmet with a walking stick, arrives unannounced at the headquarters hut; the man with wavy hair parted to the side hurries out to greet him, surprised and happy.` + TOP, ["bac-1950", "giap-1950"]],
  /* 43 */ [`The thin old man with the grey goatee laughs warmly, wiping his forehead with a small towel, sitting on a log outside the hut; officers smile around him.`, ["bac-1950"]],
  /* 44 */ [`A mountain trail: the thin old man with the grey goatee walks barefoot among the porters, a rolled sleeping mat and a small rice bag tied on his back, walking stick in hand; porters look at him with admiration.`, ["bac-1950"]],
  /* 45 */ [`A mountain observation post among rocks: the thin old man with the grey goatee looks through big binoculars toward distant smoking mountains; soldiers kneel around him.`, ["bac-1950"]],
  /* 46 */ [`Inside ${HQ}: the man with wavy hair parted to the side reports at the map; the thin old man with the grey goatee sits on a bamboo stool, listening, and begins to raise one hand.`, ["bac-1950", "giap-1950"]],
  /* 47 */ [`Close-up: the thin old man with the grey goatee holds up TWO fingers, explaining warmly; the map behind him.`, ["bac-1950"]],
  /* 48 */ [`Close-up: the thin old man with the grey goatee holds up FOUR fingers with a gentle firm smile; the man with wavy hair parted to the side nods behind him.`, ["bac-1950", "giap-1950"]],
  /* 49 */ [`The thin old man with the grey goatee taps the small fort on the map with one finger; next to it a tiny drawing of the big fortress town looking lost and alone.`, ["bac-1950"]],
  /* 50 */ [`Outside the hut, the thin old man with the grey goatee talks to a group of young officers sitting on the grass, one finger raised, kind but serious; the officers listen.`, ["bac-1950"]],
  // ── Hồi 5 – Đông Khê
  /* 51 */ [`Dawn: Vietnamese mountain guns fire from a hillside, flashes and white smoke; in the distance shells burst on ${DK}.` + TOP, []],
  /* 52 */ [`High view: ${DK} surrounded on all sides by many columns of ${VN} closing in like a ring, small arrows of soldiers coming from every direction.` + TOP, []],
  /* 53 */ [`A mountain observation post: the thin old man with the grey goatee and the man with wavy hair parted to the side stand side by side among rocks, looking through binoculars toward a distant fort under smoke.`, ["bac-1950", "giap-1950"]],
  /* 54 */ [`${DK} in battle: on the left side Vietnamese soldiers climb the hill with flags of smoke; on the right side the slope is empty and quiet, nobody there.`, []],
  /* 55 */ [`Night in the jungle: a column of ${VN} stops at a fork of two dark paths, the leader looks at a compass and scratches his head, lost.`, []],
  /* 56 */ [`Six French fighter planes dive over the hills firing, while the big stone fort fires back with heavy guns; smoke and flashes.`, []],
  /* 57 */ [`Close-up: the man with wavy hair parted to the side lowers his binoculars, worried frown, biting his lip, smoke on the horizon.`, ["giap-1950"]],
  /* 58 */ [`At the observation post: a young officer says something confidently with a big smile, while the thin old man with the grey goatee turns to him with a calm warning look, one finger raised.`, ["bac-1950"]],
  /* 59 */ [`Morning, the field telephone: the thin old man with the grey goatee speaks into the handset, firm and calm; a soldier holds the wire.`, ["bac-1950"]],
  /* 60 */ [`${MAP.replace("the Vietnam-China border region", "the Dong Khe fort area")}: a red arrow curves around the fort and hits it from behind (from the east).` + NOBODY, []],
  /* 61 */ [`Night battle at the third barbed-wire fence of ${DK}: the young soldier with the round boyish face crawls under the wire holding a satchel charge; a bright flash nearby; his right arm hangs limp in a torn sleeve (no blood).`, ["la-van-cau"]],
  /* 62 */ [`Close-up portrait: the young soldier with the round boyish face, very young, determined eyes, a cloth-wrapped satchel charge hugged to his chest, night battle glow behind.` + TOP, ["la-van-cau"]],
  /* 63 */ [`In a trench at night: the young soldier with the round boyish face, his right arm hanging limp in a torn sleeve, speaks to a squad leader holding a machete-spear; the squad leader looks shocked.`, ["la-van-cau"]],
  /* 64 */ [`Close-up: the squad leader (a Vietnamese soldier about 25) shakes his head in disbelief, pointing back toward the first-aid post behind.`, []],
  /* 65 */ [`The young soldier with the round boyish face lifts the satchel charge easily with his LEFT hand only, firm face, saying something.`, ["la-van-cau"]],
  /* 66 */ [`The young soldier with the round boyish face crawls up the slope toward a concrete blockhouse, dragging the heavy satchel charge with his left hand; flashes in the night sky. His right sleeve is empty and tied (no blood, no wound shown).`, ["la-van-cau"]],
  /* 67 */ [`Close-up of a blockhouse gun slit at night: a satchel charge being pushed into the slit by a soldier's foot and left hand; a rifle butt from inside pushing it back.` + HANDS, []],
  /* 68 */ [`Symbolic: at dawn, a broken concrete blockhouse with its gun slit covered by an olive soldier's jacket and a leaf-camouflaged helmet resting on top; soldiers charging past it up the hill.` + NOBODY.replace("no people, no figures, no faces", "the charging soldiers seen from the back, small, no faces"), []],
  /* 69 */ [`Morning, ${DK} after the battle: smoke drifting, the red flag with one yellow star on the stone fort wall; in the foreground an old thin hand with one finger folded down and three still raised.` + TOP, []],
  // ── Hồi 6 – Thắng mà bị khuyên rút
  /* 70 */ [`Inside ${HQ}: officers stand quietly with heavy faces around the map table, a stack of folded olive jackets and helmets on a bench by the wall.`, []],
  /* 71 */ [`The man with wavy hair parted to the side stands before the officers at the map, hand on the table, admitting mistakes honestly, serious face.`, ["giap-1950"]],
  /* 72 */ [`Inside the hut: a Chinese military adviser about 47, broad face, short hair, plain grey-green uniform with no insignia, shakes his head and waves his hand over the map; the man with wavy hair parted to the side listens.`, ["giap-1950"]],
  /* 73 */ [`Close-up: the same Chinese adviser points backward over his shoulder toward the north, suggesting to pull back; the map table in front of him.`, []],
  /* 74 */ [`Close-up: the man with wavy hair parted to the side shakes his head calmly and raises two fingers, firm eyes.`, ["giap-1950"]],
  /* 75 */ [`Deep jungle beside ${RC4}: hundreds of ${VN} lie silently hidden under leaves along the slopes, waiting, looking down at the empty road.` + TOP, []],
  // ── Hồi 7 – Phía Pháp
  /* 76 */ [`Hanoi 1950, a French colonial headquarters office with tall windows and a ceiling fan: the French general with grey hair and heavy jowls stands at a big wall map (no letters), hands behind his back, hesitating.` + TOP, ["carpentier"]],
  /* 77 */ [`The French general with grey hair slams his finger on the wall map on the road line; staff officers in khaki salute behind him.`, ["carpentier"]],
  /* 78 */ [`Night: a long column of ${LEG} and Moroccan soldiers in khaki marching north out of a small town gate, led by the thin French lieutenant-colonel with a long tired face.`, ["lepage"]],
  /* 79 */ [`Close-up: the thin French lieutenant-colonel with a long tired face shakes hands with another French officer, a gloomy look, as if saying goodbye forever.`, ["lepage"]],
  /* 80 */ [`Close-up: an angry French general's hand writes a telegram (only wavy lines) and presses it to a radio operator; red-faced worry.` + HANDS, []],
  /* 81 */ [`A telegram slip (only wavy lines) lies crumpled on the floor of the colonial office, under the boot of the French general with grey hair who walks away.`, ["carpentier"]],
  /* 82 */ [`${CB}: the stocky Legion officer with a white kepi leads a very long column out of town: trucks, cannons pulled by trucks, soldiers, and civilian families with bundles and children.` + TOP, ["charton"]],
  /* 83 */ [`On ${RC4}: the stocky Legion officer with a white kepi signals with his cane; soldiers push trucks and cannons off the cliff edge, then the column turns off the road into the jungle.`, ["charton"]],
  /* 84 */ [`Cao Bang town empty and quiet, the citadel gate wide open, no French soldiers; in the foreground an old thin hand with the little finger folded down.` + NOBODY.replace("no people, no figures, no faces", "only the hand, no faces"), []],
  // ── Hồi 8 – Cốc Xá
  /* 85 */ [`A Vietnamese ambush position on a jungle slope beside ${RC4}, almost empty: a few soldiers left guarding piles of rifles, looking at an empty rice pot.`, []],
  /* 86 */ [`A long line of ${VN} walking AWAY from the ambush down a mountain path, each carrying an empty rice basket on his back, going to fetch rice.`, []],
  /* 87 */ [`Through the dense jungle below the empty ambush hill, a long quiet column of ${LEG} and Moroccan soldiers creeps past unseen, led by the thin French lieutenant-colonel with a long tired face.`, ["lepage"]],
  /* 88 */ [`${VN} run down the slopes from every side, chasing a French column into a narrow valley between limestone walls.`, []],
  /* 89 */ [`Wide view: the Coc Xa gorge, a deep round basin surrounded by vertical grey limestone cliffs, only one narrow exit at the end; jungle at the bottom, mist.` + TOP + NOBODY, []],
  /* 90 */ [`${LEG} climb down a vertical limestone cliff on thick jungle vines, each one with a wounded comrade tied on his back with cloth straps; exhausted faces.`, []],
  /* 91 */ [`${VN} on top of the cliffs cup their hands around their mouths and shout down into the gorge.`, []],
  /* 92 */ [`In the jungle, the stocky Legion officer with a white kepi sits on a rock with his staff officers, hands raised, surrounded by ${VN}; his cane on the ground.` + TOP, ["charton"]],
  /* 93 */ [`The thin French lieutenant-colonel with a long tired face walks out of the jungle with his hands up, exhausted, unshaven, followed by his officers.`, ["lepage"]],
  /* 94 */ [`A cheerful jungle camp: ${VN} sit in a circle eating a feast of meat and rice from big pots, laughing; one reads aloud a letter (only wavy lines); in the corner an old hand with two fingers folded.`, []],
  // ── Hồi 9 – Hệ quả
  /* 95 */ [`${MAP}: the French fort icons along the road disappearing one by one from north to south, small dust clouds of fleeing trucks heading south.` + NOBODY, []],
  /* 96 */ [`Visual metaphor: the heavy iron chain along the border road breaks and falls apart; villagers and soldiers cheer on the mountain road, the red flag with one yellow star.` + TOP, []],
  /* 97 */ [`Thought-bubble style: a French historian in a 1960s tweed jacket writing at a desk with books; above him a cloud bubble shows an 18th-century French officer in a tricorne hat falling at a snowy fortress (Quebec).`, []],
  // ── Kết
  /* 98 */ [`Visual metaphor, two halves: left, a soldier banging his helmeted head against a huge stone wall; right, a hand pulling out a small wooden bolt and a big gate swinging open by itself.` + NOBODY.replace("no people, no figures, no faces", "one cartoon soldier on the left only"), []],
  /* 99 */ [`An old thin hand with all four fingers now folded into a gentle fist, resting on the map; warm lamp light; the man with wavy hair parted to the side smiling softly behind it.`, ["giap-1950"]],
  /* 100 */ [`Present day: a quiet memorial corner in a Hanoi home, a framed black-and-white style cartoon portrait of a young soldier (no text), a folded old olive uniform with one empty right sleeve, a medal box, incense smoke, flowers (yellow chrysanthemums).` + NOBODY + TOP, []],
  /* 101 */ [`1954: a huge valley basin surrounded by green mountains (Dien Bien Phu); soldiers pulling a big cannon with ropes up a steep jungle slope at night, the cannon half way; the man with wavy hair parted to the side watches with a hard thoughtful face.` + TOP, ["giap-1950"]],
  /* 102 */ [`Wide view at dusk: the Dien Bien Phu valley seen from the mountains, mist in the basin, the first evening star; nobody, calm and mysterious.` + NOBODY, []],
];

// ── read script lines in order
const lines = [];
for (const l of fs.readFileSync(DIR + "kich-ban.md", "utf8").split(/\r?\n/)) {
  const m = l.match(/^(\d+)\.\s+(.*)$/);
  if (m && Number(m[1]) <= S.length) lines.push(m[2]);
}
if (lines.length !== S.length) throw new Error(`kịch bản ${lines.length} câu, prompt ${S.length}`);
const tts = fs.readFileSync(DIR + "tts-ngat-nhip.txt", "utf8").trim().split(/\r?\n/);
if (tts.length !== S.length) throw new Error(`tts ${tts.length} dòng`);

const job = (id, [image, chars]) => ({ id, refs: ["ref-style-2.jpg", ...chars.map((k) => `ref-${k}.jpg`)], prompt: STYLE + (chars.length ? CAST : "") + image + (chars.some((c) => REVERED.includes(c)) ? RESPECT : "") + (chars.includes("bac-1950") ? "" : NOBAC) + END });
const jobs = [];
const scenes = lines.map((text, i) => {
  let title;
  const m = text.match(/`\[([^\]]+)\]`\s*/);
  if (m) { title = m[1].replace(/\s*\|\s*/g, "\\N"); text = text.replace(m[0], ""); }
  const narration = text.replace(/\*\([^)]*\)\*/g, "").trim();
  const [image, chars] = S[i];
  const s = { narration, image };
  if (title) s.title = title;
  if (chars.length) s.characters = chars;
  jobs.push(job("s" + String(i + 1).padStart(3, "0"), S[i]));
  return s;
});
for (const n of [1, 4, 10]) scenes[n - 1].titleSize = 92;

// camera accents (src/camera.py)
const Z = (x, y, z, t = 0) => ({ t, x, y, z });
const PUNCH = (x, y, z, shake) => ({ path: [Z(0.5, 0.5, 1), Z(x, y, z, 0.45), Z(x, y, z * 1.03, 1)], ease: "out", ...(shake ? { shake: { at: shake, dur: 0.4, amp: 0.006 } } : {}) });
const WHIP = (dir) => ({ whip: { dir, dur: 0.3 }, path: [Z(0.5, 0.5, 1.07), Z(0.5, 0.5, 1, 1)] });
const BLACK = (s) => ({ black: s, path: [Z(0.5, 0.5, 1), Z(0.5, 0.5, 1.06, 1)] });
const SHAKE = { path: [Z(0.5, 0.5, 1.05), Z(0.5, 0.5, 1, 1)], shake: { at: 0.2, dur: 0.5, amp: 0.01 } };
const CAMERA = {
  9: PUNCH(0.5, 0.45, 1.35), 12: WHIP("right"), 20: WHIP("left"), 24: PUNCH(0.5, 0.5, 1.3), 35: PUNCH(0.5, 0.5, 1.35),
  51: SHAKE, 57: PUNCH(0.5, 0.4, 1.3), 67: SHAKE, 76: WHIP("right"), 89: WHIP("left"), 100: BLACK(0.4),
};
// AI clips (2026-12-03, Omni 1.2 Flash 4 s, 12 tín dụng/clip; người dùng duyệt 10 cảnh đầu: "ok làm đi, xong r render lun").
// prompt videos/v2/omni-prompts.json (mk.mjs), clip gốc videos/v2/<id>-omni.mp4, bản dùng videos/<id>.mp4. Tốc độ gốc.
const OMNI_IDS = ["s001", "s002", "s003", "s005", "s006", "s008", "s009", "s017", "s022", "s023"];
fs.mkdirSync(DIR + "videos", { recursive: true });
const CLIPS = [];
for (const id of OMNI_IDS) if (fs.existsSync(DIR + `videos/v2/${id}-omni.mp4`)) {
  fs.copyFileSync(DIR + `videos/v2/${id}-omni.mp4`, DIR + `videos/${id}.mp4`); CLIPS.push(id);
}
for (const id of CLIPS) scenes[Number(id.slice(1)) - 1].video = "omni";
for (const [n, c] of Object.entries(CAMERA)) if (!CLIPS.includes("s" + String(n).padStart(3, "0"))) scenes[n - 1].camera = c;

const SLUG = "1950-bien-gioi-thu-dong";
const project = {
  title: "1950 – Biên giới thu đông",
  series: "Series Võ Nguyên Giáp – Tập 2",
  preset: "cartoon-flat",
  format: "9:16",
  imageProvider: "manual",
  animate: "flow",
  animateScope: "marked",
  clipSpeed: "original",
  veoAudio: { volume: 1, lufs: -24 },
  motion: "alternate",
  pace: { tail: 2.5 },
  tts: "manual",
  voiceNote: "vibi.pro, giọng Tuấn Anh = ElevenLabs HG0MlJIknmaXREpTckfK, eleven_v3, stability 0.5, speed 1, lời từ tts-ngat-nhip.txt",
  brand: { logo: "auto", watermark: null, logoWidth: 0.18, logoOpacity: 0.7, logoBlur: 0.8, logoMarginX: 0.06 },
  loudnorm: -16,
  music: `projects/vo-nguyen-giap/${SLUG}/music/bgm.wav`,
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
// BLANK cần chèn chữ sau khi có ảnh: s007 + s031 biển chỉ đường (CAO BẰNG), s015 cột biển đường (ĐƯỜNG SỐ 4).
// Để trống có chủ đích: điện báo (s034, s035, s080, s081), bản đồ, thư khen (s094), di ảnh (s100).
