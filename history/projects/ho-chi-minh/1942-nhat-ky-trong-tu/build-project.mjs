// usage: node build-project.mjs  -> project.json (narration + titles from kich-ban.md, image prompts below)
//        and flow-jobs.json (one Flow job per scene: refs to attach + full prompt).
// Scene k = k-th numbered line of kich-ban.md = line k of tts-ngat-nhip.txt (106 scenes since 2026-11-30: new line 100 = callback, image copied from s011; 104-105 = questions teasing episode 5; 106 = sign-off C, image copied from s105).
// Style 2026-11-18: every image attaches ref-style-2.jpg + approved character sheets (uploaded as ref-<key>.jpg).
// Revered figures (Bác, Phạm Văn Đồng, Võ Nguyên Giáp): clear dignified faces. Ordinary 1940s VIETNAMESE clothes (user 2026-11-28:
// Nùng side-button shirt "giống Trung Quốc"; 1943 = no army yet, no uniforms, no pith helmets).
// Blank signs to letter later (Alegreya SC Bold, bang-chu): s019 TÚC VINH, s052 LAI TÂN.
import fs from "node:fs";
import { fileURLToPath } from "node:url";
const DIR = fileURLToPath(new URL(".", import.meta.url));

const characters = {
  "bac-1942": { name: "Hồ Chí Minh 1942–43", look: "very thin Vietnamese man about 52, thin sparse dark-grey goatee and thin mustache, short dark hair, dark indigo Vietnamese short shirt with cloth buttons down the middle of the chest, indigo trousers" },
  "pham-van-dong": { name: "Phạm Văn Đồng 1943", look: "Vietnamese man about 37, hair combed back, plain dark brown peasant shirt with turned-down collar, black trousers, khaki shoulder bag" },
  "vo-nguyen-giap": { name: "Võ Nguyên Giáp 1943", look: "Vietnamese man about 32, wavy black hair parted to the side, off-white short cotton shirt, dark brown trousers, conical hat on his back, khaki shoulder bag" },
  "anh-cap": { name: "Anh Cáp, liên lạc", look: "wiry Tay man about 30, wide honest face, faded indigo shirt, trousers rolled up, cloth bundle on his back" },
  "si-quan-qdd": { name: "Sĩ quan Quốc dân đảng", look: "stocky Chinese Nationalist officer about 45, small black mustache, grey-blue uniform, plain peaked cap, pistol holster" },
  "linh-gac": { name: "Lính gác / áp giải", look: "young Chinese Nationalist soldier, grey-blue uniform, plain soft cap, puttees, rifle, ring of iron keys" },
  "dan-dao": { name: "Chàng trai dẫn đường 19 tuổi", look: "young Chinese guide, round face, grey peasant jacket, bundle on a stick" },
};
const REF = (k) => `ref-${k}.jpg`;
const REVERED = ["bac-1942", "pham-van-dong", "vo-nguyen-giap"];

const STYLE = "Create a NEW image. Use the first attached cartoon image ONLY as the art-style reference: copy ONLY its drawing style, NEVER its content: do not copy any people, children, buildings, gates, trees or pink blossoms from it. Drawing style: a simple TV-cartoon look, big heads, simplified bodies, round white eyes with black dot pupils, bold simple eyebrows, simple line nose, simple mouth, very flat solid colours, thick uniform black outlines, no shading, no gradients, no texture, bright even light. Colours vivid and eye-catching like a bright TV cartoon (blue sky with white clouds for day scenes, fresh green mountains, rich warm wood browns, indigo blue clothes, pink/orange accents, pure black), strong clean contrast, no pale or washed-out areas. Night, prison and sad scenes stay flat too: flat navy or grey-blue walls, flat yellow lamp light, flat white moonlight. ";
const CAST = "The other attached images are APPROVED character sheets: draw those characters with EXACTLY the same face, hair and clothes as in their sheets (do not copy the sheet layout or the beige background). ";
const RESPECT = " The thin man with the dark-grey goatee in the indigo shirt, the man in the brown shirt and the man in the off-white shirt are revered Vietnamese leaders: draw their faces clearly and recognisably like their sheets, calm and dignified, mouth closed, no sweat drops, no silly or comic faces; the thin man's goatee and hair stay dark grey-black, not white (unless the prompt says he is old).";
const END = " Characters large in the frame (about 60% of the frame height) unless the shot is a wide view; frame full edge to edge with period details, three depth layers. Historically accurate for southern China (Guangxi) and northern Vietnam 1942-1945: no modern objects (except in a scene explicitly set today), no flags, no badges, no emblems, no insignia with letters. Vietnamese people wear ordinary 1940s Vietnamese clothes, never Chinese-style frog buttons. NO pink or white blossoms anywhere: no cherry trees, no peach trees, no flowering trees, no falling petals. No text, no letters, no numbers, no captions, no watermark anywhere; any sign, board, plaque, paper, book page, newspaper or document is BLANK or shows ONLY plain wavy grey lines, never letters, never Chinese characters, never fake words. Generate exactly 1 image, vertical 9:16.";
const NOBAC = " The thin old man with the grey goatee is NOT in this scene: nobody here has a beard or a goatee; the man in the dark brown shirt and the man in the off-white shirt are clean-shaven.";
const TOP = " Keep the top quarter of the frame simple (sky, plain wall, mist or darkness), room for a big title.";
const NOBODY = " Nobody in the scene: no people, no figures, no faces.";
const HUT = "a simple hut of split bamboo walls and palm-leaf thatch roof in the forest of Cao Bang, northern Vietnam, 1943: a low bamboo table, a small oil lamp, a bamboo bed, rain outside";
const CELL = "a small bare prison cell in a county jail in Guangxi, China, 1942: grey-blue plastered walls with cracks, a heavy dark wooden door with iron straps, one small high window with iron bars, a straw mat on an earth floor";
const STOCKS = "a long heavy wooden leg stock (a thick wooden plank with round holes locking the ankles) fixed to the floor";
const NOTEBOOK = "a small thin hand-sewn notebook (about the size of a palm) with a plain faded blue-grey cover and a black cloth spine, completely BLANK cover";
const NEWS = "old Chinese newspaper sheets whose printed columns are drawn ONLY as tiny grey wavy lines (no characters)";
const TOWN = "a small market town street in Guangxi, China, 1942: grey brick shop-houses with dark tile roofs and wooden shutters, limestone peaks behind, baskets and jars at the shop fronts";
const SUITCASE = "an old woven rattan suitcase (brown wicker, leather straps)";

// [image prompt, characters[], extra refs[]] in script order (106 scenes)
const S = [
  // ── Hook
  /* 1 */ [`Night inside ${HUT}: the man in the dark brown shirt sits at the low bamboo table under a small oil lamp, slowly writing on a sheet of paper with a pen, a sad heavy face, head bowed; a black mourning ribbon lies on the table.` + TOP, ["pham-van-dong"]],
  /* 2 */ [`Close-up: the man in the dark brown shirt holds the pen above the sheet, hesitating, eyes lowered with grief; the lamp flame lights his face; the paper shows only a few wavy grey lines.`, ["pham-van-dong"]],
  /* 3 */ [`Close-up from above: two hands slowly open the lid of ${SUITCASE} on a bamboo floor; inside: a neatly folded dark indigo shirt, a small pencil, a few books with blank covers, a bamboo walking stick lies beside it; dim lamp light.` + NOBODY.replace("no faces", "only hands"), []],
  /* 4 */ [`Inside the hut: the man in the dark brown shirt, the man in the off-white shirt and the wiry man in indigo kneel quietly around the open rattan suitcase; one lifts the folded indigo shirt gently with both hands; heads bowed, silent sorrow; lamp light.`, ["pham-van-dong", "vo-nguyen-giap", "anh-cap"]],
  /* 5 */ [`Symbolic still life in the dark: a small framed portrait drawing of the thin man with the dark-grey goatee stands on a bamboo table, a black mourning ribbon across one corner of the frame, a candle and a bowl of incense sticks in front; thin smoke rising.` + TOP, ["bac-1942"]],
  /* 6 */ [`Sudden contrast: ${CELL}; a beam of daylight from the barred window falls on the thin man with the dark-grey goatee, very much alive, sitting upright on the straw mat, calm, bright eyes looking up at the light.`, ["bac-1942"]],
  /* 7 */ [`Visual metaphor in flat cartoon style: a big cartoon ear in profile on the left; from the right two white speech bubbles (BLANK, empty) fly toward it and twist into a knot in the middle, with small swirling "confusion" lines; a plain dark red background.` + TOP + NOBODY.replace("no faces", "only the ear"), []],
  /* 8 */ [`Low close-up inside the dim prison cell: the thin man's right ankle is locked in ${STOCKS}; his black cloth shoe lies beside it; behind, out of focus, he sits calmly.`, ["bac-1942"]],
  /* 9 */ [`Inside the prison cell: the thin man with the dark-grey goatee sits on the straw mat with one ankle in the wooden stock, writing calmly with a tiny pencil stub in the white margin of an old newspaper held on his knee, a faint peaceful smile.`, ["bac-1942"]],
  /* 10 */ [`Wide symbolic view: a long winding dirt road across rows of limestone mountains in Guangxi, and along it, one after another into the distance, many small grey prison buildings with dark gates, getting smaller and smaller toward the horizon; a grey-blue sky.` + TOP + NOBODY, []],
  /* 11 */ [`Close-up: two hands hold an old Chinese newspaper; in its white margin a few short handwritten lines in black ink, drawn ONLY as wavy lines, glow softly in warm light.` + NOBODY.replace("no faces", "only hands"), []],
  /* 12 */ [`Close-up portrait: the thin man with the dark-grey goatee stands at the small barred window of the cell, his face in a beam of light, calm and serene, a slight smile, eyes looking far away.` + TOP, ["bac-1942"]],
  /* 13 */ [`Close-up: ${NOTEBOOK} lies on a rough wooden board in a dark room, lit by a single beam of light; a tiny pencil stub beside it.` + NOBODY, []],
  // ── Hồi 1
  /* 14 */ [`Dawn on a mountain path at Pac Bo, Cao Bang, August 1942: the thin man with the dark-grey goatee, a small cloth bundle tied on his BACK (no shoulder bag, nothing in front of his body), turns to wave goodbye to two Tay villagers in indigo at the edge of the forest: one hand holds a bamboo walking stick down by his side, the other hand is raised in a wave, nothing else in his hands. He has EXACTLY two arms and two hands; every person has exactly two hands. Misty green limestone peaks.`, ["bac-1942"]],
  /* 15 */ [`Wide view: on a valley road in northern Indochina, a column of Japanese soldiers in khaki uniforms with rifles marches past; up on the hillside in the foreground, the thin man with the dark-grey goatee watches them from behind bamboo, serious and thoughtful.`, ["bac-1942"]],
  /* 16 */ [`Close-up: the thin man's hand holds a small white business card (completely BLANK) in front of his chest; his calm face above it.`, ["bac-1942"]],
  /* 17 */ [`A French colonial police office: on a dark wooden desk, an old yellowed file with a small black-and-white photo of a young Vietnamese man with a hat clipped to it, a magnifying glass on top, a black telephone; on the wall behind, a corkboard with pinned papers and red string.` + NOBODY.replace("no faces", "only the small photo"), []],
  /* 18 */ [`A mountain path in Guangxi, China, 1942: the thin man with the dark-grey goatee walks with his bamboo stick, the young guide in a grey jacket with a bundle on a stick walks ahead pointing the way; green limestone hills, a blue sky.`, ["bac-1942", "dan-dao"]],
  /* 19 */ [`${TOWN}, late afternoon: the thin man with the dark-grey goatee and the young guide arrive in the street; above the street a big plain wooden signboard hangs between two houses facing the viewer (completely BLANK board).`, ["bac-1942", "dan-dao"]],
  /* 20 */ [`In the market street: a young Chinese Nationalist soldier with a rifle steps in front of the thin man and the young guide and holds out his open hand, demanding papers; shoppers stop and stare.`, ["linh-gac", "bac-1942", "dan-dao"]],
  /* 21 */ [`Close-up: the soldier's hands hold a folded travel pass paper (BLANK with a faded red round stamp mark), his frowning face behind it, eyebrows raised suspiciously.`, ["linh-gac"]],
  /* 22 */ [`The stocky officer with a small mustache leans in very close to the thin man's face, squinting suspiciously; the thin man stays calm and upright; two soldiers behind.`, ["si-quan-qdd", "bac-1942", "linh-gac"]],
  /* 23 */ [`Evening in the market street: two soldiers tie the thin man's wrists in front of him with a rope; he stands calm and dignified; the young guide is held back by another soldier; orange sunset light.`, ["linh-gac", "bac-1942", "dan-dao"]],
  /* 24 */ [`At the cave mouth at Pac Bo, Cao Bang: a tired Vietnamese messenger in brown clothes, limping, arrives and speaks; three Tay villagers and a cadre in indigo listen in shock, hands to their mouths; dusk.`, []],
  // ── Hồi 2
  /* 25 */ [`A dusty road out of a small county town in Guangxi: two soldiers with rifles walk the thin man between them, his wrists tied with a rope held by one soldier; grey town gate behind.`, ["linh-gac", "bac-1942"]],
  /* 26 */ [`Before dawn, dark navy sky with a pale moon and stars: a rooster crows on a fence post in the foreground; behind, two soldiers with a lantern lead the thin man out of a prison gate onto the road.`, ["linh-gac", "bac-1942"]],
  /* 27 */ [`A steep mountain pass: the thin man walks with tied wrists between two soldiers carrying rifles, climbing a rocky path; deep valleys and limestone peaks around.`, ["linh-gac", "bac-1942"]],
  /* 28 */ [`Very wide view: ranges of green limestone mountains one behind another to the horizon, layer after layer; a thin path winds over them; three tiny figures walk on it far away.` + TOP, []],
  /* 29 */ [`${CELL}; the thin man with the dark-grey goatee sits on the straw mat, holding up a tiny pencil stub between two fingers and looking at it, the only object he has; the rest of the cell empty.`, ["bac-1942"]],
  /* 30 */ [`Close-up from above: ${NEWS} lie on the straw mat; the thin man's hand writes with the pencil stub in the white margin around the printed columns.`, ["bac-1942"]],
  /* 31 */ [`The thin man sits by the barred window sewing a small stack of newspaper strips together with a needle and thread into a little booklet, concentrated, patient.`, ["bac-1942"]],
  /* 32 */ [`Close-up: the first page of ${NOTEBOOK} lies open: at the top a simple black ink drawing of two fists bound by a chain at the wrists, below it four short lines of handwriting drawn ONLY as wavy lines; warm light.` + TOP + NOBODY.replace("no faces", "only the drawing of fists"), []],
  /* 33 */ [`Close-up portrait: the thin man with the dark-grey goatee in the cell looks straight ahead, calm and determined, a small serene smile, light from the window on his face.`, ["bac-1942"]],
  /* 34 */ [`Night in a crowded prison room lit by one small oil lamp: a row of prisoners in ragged grey clothes lie on the floor, every right ankle locked in ${STOCKS}; among them the thin man with the dark-grey goatee lies awake, calm.`, ["bac-1942"]],
  /* 35 */ [`Visual metaphor in flat cartoon style: the heavy wooden leg stock drawn like a dark wooden beast with big square teeth, its jaws biting down on a man's right ankle; prison floor, night.` + NOBODY.replace("no faces", "only the ankle and the wooden beast"), []],
  /* 36 */ [`At a prison gate: a scared new prisoner in rags holds out a few copper coins; a smug guard with a ring of keys takes them with a greedy grin; the thin man watches from inside, unimpressed.`, ["linh-gac", "bac-1942"]],
  /* 37 */ [`In the prison yard: several prisoners in ragged clothes sit on the ground picking lice from their shirts, a daily chore; the thin man sits among them, calmly doing the same.`, ["bac-1942"]],
  /* 38 */ [`In a corner of the prison room: a young Chinese peasant mother in a faded blue jacket holds a crying baby, the baby's mouth wide open wailing with tears; the thin man looks at them with compassion.`, ["bac-1942"]],
  /* 39 */ [`Flashback scene: in a village, soldiers lead the young peasant mother away by the arm while her baby cries in her arms; far behind, a young man hides in a bamboo grove, fleeing conscription.`, ["linh-gac"]],
  /* 40 */ [`Close-up of a grey prison wall: four groups of scratched tally marks; a beam of light moves across them.` + NOBODY, []],
  /* 41 */ [`The thin man with the dark-grey goatee looks at his reflection in a basin of water, touching his cheek with one finger; his hair has more grey; a gentle wry smile.`, ["bac-1942"]],
  /* 42 */ [`The thin man sits wrapped in a thin worn blanket in the cell, much thinner, cheeks hollow, his indigo shirt torn at the elbow, but his eyes still bright and calm.`, ["bac-1942"]],
  /* 43 */ [`The thin man walks unsteadily on a road, leaning on his stick and squinting as if his eyes are tired, two soldiers walking behind him.`, ["bac-1942", "linh-gac"]],
  /* 44 */ [`A provincial government office in Nanning 1942 with tall dark wooden doors: two officials in grey tunics at a desk push a thin file back across the table, shaking their heads; the stocky officer holds the file, annoyed.`, ["si-quan-qdd"]],
  /* 45 */ [`On a road: the thin man is walked away again between two soldiers, past a horse cart, toward another range of mountains.`, ["linh-gac", "bac-1942"]],
  /* 46 */ [`An old hand-drawn paper map of Guangxi province, China in flat cartoon style: blue rivers, green mountain symbols, many small grey dots for towns scattered across it; parchment colour; no text, no labels.` + NOBODY, []],
  /* 47 */ [`At a desk: the stocky officer flips through a file folder that is completely empty, holding up a blank page, shrugging with a puzzled face.`, ["si-quan-qdd"]],
  // ── Hồi 3
  /* 48 */ [`Close-up: hands gently open ${NOTEBOOK}; the pages are full of short handwritten verses drawn ONLY as wavy lines; warm golden light rises from the pages.` + NOBODY.replace("no faces", "only hands"), []],
  /* 49 */ [`The thin man with the dark-grey goatee sits in the cell holding his pencil, chuckling softly to himself, eyes twinkling with humour.`, ["bac-1942"]],
  /* 50 */ [`Inside a prison room: a group of prisoners squat in a circle gambling openly with dice and small coins on the floor; a guard leans against the wall watching with a grin; in the corner the thin man watches with amused eyes.`, ["linh-gac", "bac-1942"]],
  /* 51 */ [`A prisoner gambler in rags slaps his forehead with regret, a thought bubble above him shows himself outside being arrested for gambling; dice on the floor.`, []],
  /* 52 */ [`The gate of a county prison in Guangxi: a grey brick wall and dark wooden gate with a plain wooden plaque above it facing the viewer (completely BLANK plaque); through the open gate, inside, the jail chief sits at a table gambling with dice, coins piled up.` + TOP, []],
  /* 53 */ [`Night in an office: the county magistrate in a dark Chinese robe lies on a wooden opium couch beside a small glowing opium lamp, holding a long opium pipe, heavy-lidded and lazy; papers ignored on a desk.`, []],
  /* 54 */ [`The thin man writes the last line in the margin of his newspaper by the barred window, a sly small smile; outside the window a sleepy quiet town under the evening sky.`, ["bac-1942"]],
  /* 55 */ [`Ironic wide view: a peaceful little town under a calm evening sky with a big round moon, a willow by the river; but in the foreground, through a lit window, officials gamble and a guard leads a chained prisoner past.` + TOP, []],
  /* 56 */ [`Night inside the cell: a thin silver line of moonlight shines through a crack in the heavy wooden door; the thin man with the dark-grey goatee lifts his head and looks at it, his face lit softly.`, ["bac-1942"]],
  /* 57 */ [`Still life in the cell at night: the bare earth floor with only an empty chipped bowl and a straw mat, no wine, no flowers; moonlight lies across them.` + NOBODY, []],
  /* 58 */ [`Whimsical flat cartoon: outside the prison door at night, a big round full moon with a gentle friendly face peeks through the crack of the door; inside, the thin man looks back at it, smiling softly.`, ["bac-1942"]],
  /* 59 */ [`Close-up: the ankle locked in the wooden stock on the floor, and just above it a bright beam of moonlight from the door crack falls across the floor and over the wooden stock.` + NOBODY.replace("no faces", "only the ankle"), []],
  /* 60 */ [`Dusk on a mountain village road: the thin man walks with tied wrists between two soldiers; he turns his head to look at a young Chinese village girl grinding corn with a round stone hand mill in front of a small house.`, ["bac-1942", "linh-gac"]],
  /* 61 */ [`Night in the village: the girl has finished grinding; a small clay charcoal stove glows bright red-orange in front of the house, the only warm light in the dark blue night.`, []],
  /* 62 */ [`Split image down the middle: on the LEFT a dark navy dusk sky over the mountains with birds flying home; on the RIGHT a warm glowing red-orange charcoal fire.` + NOBODY, []],
  // ── Hồi 4
  /* 63 */ [`Inside ${HUT}: the man in the dark brown shirt and the man in the off-white shirt sit waiting by the oil lamp, worried, looking at the doorway where rain falls; an empty cup on the table.` + TOP, ["pham-van-dong", "vo-nguyen-giap"]],
  /* 64 */ [`Night in Cao Bang: French colonial soldiers in pith helmets with rifles and torches search a forest edge, a hut burning in the background, villagers fleeing into the dark trees.`, []],
  /* 65 */ [`Dawn: the wiry man in indigo with a cloth bundle on his back sets off alone on a misty mountain path toward the border, walking stick in hand, determined.`, ["anh-cap"]],
  /* 66 */ [`An office in Guangxi, China: the wiry man in indigo stands at a desk asking something politely; the stocky officer with a small mustache sits behind the desk, bored, fanning himself with a paper fan.`, ["anh-cap", "si-quan-qdd"]],
  /* 67 */ [`The stocky officer waves a hand carelessly and answers with two short white speech bubbles (BLANK, empty) one after the other; the wiry man in indigo listens intently.`, ["si-quan-qdd", "anh-cap"]],
  /* 68 */ [`Close-up: the wiry man in indigo freezes in shock, eyes wide, mouth slightly open, his face pale, the world going dark behind him.`, ["anh-cap"]],
  /* 69 */ [`Inside the hut by lamp light: the man in the dark brown shirt sits writing on a sheet of paper; the man in the off-white shirt stands beside him with a hand on his shoulder, both grief-stricken.`, ["pham-van-dong", "vo-nguyen-giap"]],
  /* 70 */ [`Night: the man in the off-white shirt, wearing his conical hat, walks alone across hills of tall pale grass under a starry navy sky, a few lonely house lights far away on the mountains, a tear on his cheek.`, ["vo-nguyen-giap"]],
  /* 71 */ [`Inside the hut: the man in the dark brown shirt gives instructions to the wiry man in indigo who ties his bundle again, ready to go back across the border; a small shovel leans on the wall.`, ["pham-van-dong", "anh-cap"]],
  /* 72 */ [`Liuzhou, China, September 1943: the heavy prison gate swings open and the thin man with the dark-grey goatee steps out into bright sunlight, blinking, holding his small bag; a soldier stands aside.`, ["bac-1942", "linh-gac"]],
  /* 73 */ [`A meeting room: three Chinese Nationalist officials around a table look at a thin empty file, shrugging and spreading their hands.`, ["si-quan-qdd"]],
  /* 74 */ [`A Chinese Nationalist general's office: a hand slides an old photo of a young Vietnamese man in a hat into a desk drawer, while a telegram form on the desk stays BLANK and unsent; dim light.` + NOBODY.replace("no faces", "only the hand and the small photo"), []],
  /* 75 */ [`Close-up: the thin man with the dark-grey goatee holds his small blank name card and looks at it with a quiet knowing smile.`, ["bac-1942"]],
  /* 76 */ [`A green hillside near Liuzhou: the thin man climbs slowly with his bamboo stick, one step at a time, legs thin and weak, but smiling, breathing the fresh air.`, ["bac-1942"]],
  /* 77 */ [`The thin man stands on a mountain top: white clouds hug the limestone peaks all around, a river below shines like a mirror, the sky clear blue; he looks south toward home.` + TOP, ["bac-1942"]],
  /* 78 */ [`At a small table by a window: the thin man writes a few lines in the margin of a Chinese newspaper with a brush, then folds the newspaper to send it.`, ["bac-1942"]],
  /* 79 */ [`Inside the hut in Cao Bang: the man in the dark brown shirt, the man in the off-white shirt and two other cadres crowd around a Chinese newspaper spread on the bamboo table, pointing at its margin excitedly.`, ["pham-van-dong", "vo-nguyen-giap"]],
  /* 80 */ [`Close-up: the man in the off-white shirt holds the newspaper close, eyes wide with joy, recognising the handwriting.`, ["vo-nguyen-giap"]],
  /* 81 */ [`Extreme close-up of the newspaper margin: short handwritten lines in black ink and a little four-line poem below them, all drawn ONLY as wavy lines, glowing warmly.` + TOP + NOBODY, []],
  /* 82 */ [`The wiry man in indigo steps into the hut doorway; everyone inside turns to stare at him, holding up the newspaper.`, ["anh-cap", "pham-van-dong", "vo-nguyen-giap"]],
  /* 83 */ [`The wiry man in indigo scratches his head, embarrassed, and imitates the officer's careless hand wave as he explains.`, ["anh-cap"]],
  /* 84 */ [`Flat cartoon explanation: the stocky officer from before nods, with a white speech bubble containing a big green tick mark.` + TOP, ["si-quan-qdd"]],
  /* 85 */ [`Flat cartoon explanation: the wiry man in indigo cups his ear, and the same speech bubble reaches him twisted into a small grey tombstone shape; his face shocked.`, ["anh-cap"]],
  /* 86 */ [`Inside the hut: everyone bursts into relieved laughter and joy, the man in the off-white shirt hugs the wiry man in indigo, the man in the dark brown shirt smiles warmly holding the newspaper.`, ["vo-nguyen-giap", "anh-cap", "pham-van-dong"]],
  // ── Kết
  /* 87 */ [`The thin man with the dark-grey goatee sits in the cell by the window light with ${NOTEBOOK} on his knee, peaceful.`, ["bac-1942"]],
  /* 88 */ [`Symbolic still life: ${NOTEBOOK} in the middle, growing thicker; around it the objects of his hardship: a wooden leg stock, a rope, an empty bowl, a worn shoe on a dusty road.` + NOBODY, []],
  /* 89 */ [`Inside the grey prison cell: the thin man sits calm; through the small barred window a bright, wide Vietnamese landscape shines in: green rice fields, mountains and a blue sky.`, ["bac-1942"]],
  /* 90 */ [`Close-up: the thin man's face, eyes closed, serene and at peace, soft light; the prison walls around him fade into a pale warm glow.`, ["bac-1942"]],
  /* 91 */ [`A simple room in Liuzhou: the thin man sits at a wooden table copying poems neatly with a brush into ${NOTEBOOK}; an ink stone beside it.`, ["bac-1942"]],
  /* 92 */ [`Close-up: ${NOTEBOOK} lies closed on a wooden table, its cover BLANK, a spotlight on it; mysterious mood.` + TOP + NOBODY, []],
  /* 93 */ [`Close-up: the last written page of the notebook, the wavy lines of verse end with one single bigger brush mark at the bottom; a finger points at the small line above it.` + NOBODY.replace("no faces", "only a finger"), []],
  /* 94 */ [`The thin man closes the notebook and rests his hand on it, a calm mysterious half-smile.`, ["bac-1942"]],
  /* 95 */ [`A dusty corner after the war: ${NOTEBOOK} lies forgotten inside ${SUITCASE} among old papers, cobwebs, a sliver of light.` + NOBODY, []],
  /* 96 */ [`Hanoi 1955, a plain office of the Presidential Palace with yellow walls and tall green shutters: a Vietnamese clerk in a white shirt holds a plain brown envelope with nothing written on it, turning it over, puzzled.`, []],
  /* 97 */ [`Hanoi 1955: an elderly Vietnamese leader, the same man as the thin man with the goatee but now about 65 with white hair and a white goatee, in a plain khaki suit, holds the small notebook with both hands and smiles warmly at the clerk who bows slightly.`, ["bac-1942"]],
  /* 98 */ [`Today: a museum room with a glass case holding the small notebook; Vietnamese school pupils in white shirts and red scarves stand around it, one girl reading from an open textbook to the others.` + TOP, []],
  /* 99 */ [`Three objects side by side on a dark wooden table in warm light: a sheet of paper with a black mourning border (BLANK), a folded Chinese newspaper with handwriting in its margin (wavy lines), and ${NOTEBOOK}.` + NOBODY, []],
  /* 100 */ [`Close-up: two hands hold an old Chinese newspaper; in its white margin a few short handwritten lines in black ink, drawn ONLY as wavy lines, glow softly in warm light.` + NOBODY.replace("no faces", "only hands"), []], // callback: image = copy of s011 (2026-11-30)
  /* 101 */ [`September 1944: the thin man with the dark-grey goatee walks down a mountain path back into the green hills of Cao Bang; two cadres hurry up the path to greet him with joy.`, ["bac-1942"]],
  /* 102 */ [`Tan Trao, August 1945: inside a small bamboo stilt hut in the jungle, the thin man lies ill on a bamboo bed under a thin blanket, eyes closed, feverish; a cadre in brown kneels beside him with a cup of water, worried.`, ["bac-1942"]],
  /* 103 */ [`Outside the bamboo hut in the jungle: a white parachute hangs caught in the tall trees; an American soldier in a 1945 olive-green uniform (no patches, no letters) with a medical bag hurries toward the hut door.`, []],
  /* 104 */ [`Inside the bamboo stilt hut at night, lamp light: the thin man with the dark-grey goatee lies ill on a bamboo bed, eyes closed; kneeling beside him, an American soldier in a 1945 olive-green uniform (no patches, no letters) opens a medical bag, his face half in shadow under a cap, mysterious mood; only the soldier's hands and the bag in warm light.`, ["bac-1942"]],
  /* 105 */ [`Very wide high view: a small bamboo stilt hut at dusk deep inside a vast dark-green jungle of Tan Trao, huge trees and misty mountains all around, one warm yellow lamp glowing in the hut window, a white parachute caught high in the treetops; the hut looks tiny and lonely in the endless forest.` + TOP + NOBODY, []],
  /* 106 */ [`Very wide high view: a small bamboo stilt hut at dusk deep inside a vast dark-green jungle of Tan Trao, huge trees and misty mountains all around, one warm yellow lamp glowing in the hut window, a white parachute caught high in the treetops; the hut looks tiny and lonely in the endless forest.` + TOP + NOBODY, []], // sign-off: image = copy of s105
];

// ── read script lines in order (only the 106 narrated lines)
const lines = [];
for (const l of fs.readFileSync(DIR + "kich-ban.md", "utf8").split(/\r?\n/)) {
  const m = l.match(/^(\d+)\.\s+(.*)$/);
  if (m && Number(m[1]) <= S.length) lines.push(m[2]);
}
if (lines.length !== S.length) throw new Error(`kịch bản ${lines.length} câu, prompt ${S.length}`);
const tts = fs.readFileSync(DIR + "tts-ngat-nhip.txt", "utf8").trim().split(/\r?\n/);
if (tts.length !== S.length) throw new Error(`tts ${tts.length} dòng`);

const job = (id, [image, chars, extra = []]) => ({ id, refs: ["ref-style-2.jpg", ...chars.map(REF), ...extra], prompt: STYLE + (chars.length || extra.length ? CAST : "") + image + (chars.some((c) => REVERED.includes(c)) ? RESPECT : "") + (chars.length && !chars.includes("bac-1942") ? NOBAC : "") + END });
const jobs = [];
const scenes = lines.map((text, i) => {
  let title;
  const m = text.match(/`\[([^\]]+)\]`\s*/);
  if (m) { title = m[1].replace(/\s*\|\s*/g, "\\N"); text = text.replace(m[0], ""); }
  const narration = text.replace(/\s*\*\(.*\)\*\s*$/u, "").replace(/\s*⚠.*$/u, "").replace(/\s*\((VNG|NXB|BOOR)\)/g, "").trim();
  const [image, chars] = S[i];
  const s = { narration, image };
  if (title) s.title = title;
  if (chars.length) s.characters = chars;
  jobs.push(job("s" + String(i + 1).padStart(3, "0"), S[i]));
  return s;
});

// AI clips (2026-11-28, Omni 1.2 Flash 4 s, người dùng: "tập trung các ảnh đầu để làm video"): prompt videos/v2/omni-prompts.json,
// clip gốc videos/v2/<id>-omni.mp4 (gắn mọi clip đang có), bản dùng videos/<id>.mp4. Tốc độ gốc (clipSpeed "original").
const OMNI = JSON.parse(fs.readFileSync(DIR + "videos/v2/omni-prompts.json", "utf8"));
fs.mkdirSync(DIR + "videos", { recursive: true });
const CLIPS = Object.keys(OMNI).filter((id) => fs.existsSync(DIR + `videos/v2/${id}-omni.mp4`));
for (const id of CLIPS) {
  scenes[Number(id.slice(1)) - 1].video = OMNI[id];
  fs.copyFileSync(DIR + `videos/v2/${id}-omni.mp4`, DIR + `videos/${id}.mp4`);
}

// camera accents (src/camera.py, như tập 1941)
const Z = (x, y, z, t = 0) => ({ t, x, y, z });
const PUNCH = (x, y, z, shake) => ({ path: [Z(0.5, 0.5, 1), Z(x, y, z, 0.45), Z(x, y, z * 1.03, 1)], ease: "out", ...(shake ? { shake: { at: shake, dur: 0.4, amp: 0.006 } } : {}) });
const WHIP = (dir) => ({ whip: { dir, dur: 0.3 }, path: [Z(0.5, 0.5, 1.07), Z(0.5, 0.5, 1, 1)] });
const BLACK = (s) => ({ black: s, path: [Z(0.5, 0.5, 1), Z(0.5, 0.5, 1.06, 1)] });
const SHAKE = { path: [Z(0.5, 0.5, 1.05), Z(0.5, 0.5, 1, 1)], shake: { at: 0.2, dur: 0.5, amp: 0.01 } };
const CAMERA = {
  7: PUNCH(0.5, 0.5, 1.35, 0.5), 8: PUNCH(0.5, 0.72, 1.5), 11: PUNCH(0.45, 0.45, 1.4), 14: WHIP("right"),
  17: PUNCH(0.45, 0.62, 1.5), 20: SHAKE, 34: WHIP("left"), 44: WHIP("right"), 68: SHAKE, 90: BLACK(0.4),
};
for (const [n, c] of Object.entries(CAMERA)) if (!CLIPS.includes("s" + String(n).padStart(3, "0"))) scenes[n - 1].camera = c;

const SLUG = "1942-nhat-ky-trong-tu";
const project = {
  title: "1942 – Những ngày trong ngục Quảng Tây (tên tạm)",
  series: "Loạt Bác Hồ – Tập 4",
  preset: "cartoon-flat",
  format: "9:16",
  imageProvider: "manual",
  animate: "flow",
  animateScope: "marked",
  clipSpeed: "original",
  veoAudio: { volume: 1, lufs: -24 },
  motion: "alternate",
  pace: { tail: 2.5 }, // 2026-11-30: ~2 s of music after the sign-off, music fades out over the last 3 s
  tts: "manual",
  voiceNote: "vibi.pro, giọng Tuấn Anh = ElevenLabs HG0MlJIknmaXREpTckfK, eleven_v3, stability 0.5, speed 1, lời từ tts-ngat-nhip.txt",
  brand: { logo: "auto", watermark: null, logoWidth: 0.18, logoOpacity: 0.7, logoBlur: 0.8, logoMarginX: 0.06 },
  loudnorm: -16,
  music: `projects/ho-chi-minh/${SLUG}/music/bgm.wav`,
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
