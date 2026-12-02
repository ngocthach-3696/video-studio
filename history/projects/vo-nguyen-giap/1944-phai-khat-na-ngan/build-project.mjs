// usage: node build-project.mjs  -> project.json (narration + titles from kich-ban.md, image prompts below)
//        and flow-jobs.json (one Flow job per scene: refs to attach + full prompt).
// Series Võ Nguyên Giáp, tập 1 (12/1944). Scene k = k-th numbered line of kich-ban.md = line k of tts-ngat-nhip.txt (104 scenes).
// Style 2026-11-18: every image attaches ref-style-2.jpg + approved character sheets (uploaded as ref-<key>.jpg).
// vo-nguyen-giap + bac-1945 = copies of the approved 1945 sheets (series continuity). New sheets: characters/make-jobs.mjs.
// Blank papers/signs to letter later (Alegreya SC Bold): see BLANK list at the end.
import fs from "node:fs";
import { fileURLToPath } from "node:url";
const DIR = fileURLToPath(new URL(".", import.meta.url));

const characters = {
  "vo-nguyen-giap": { name: "Võ Nguyên Giáp 1944", look: "Vietnamese man about 33, wavy black hair parted to the side, off-white short cotton shirt, dark brown trousers" },
  "giap-1940": { name: "Võ Nguyên Giáp 1940 (thầy giáo)", look: "Vietnamese teacher about 29, wavy black hair parted to the side, short plain white Vietnamese ao canh shirt with buttons down the middle, loose long dark brown trousers, bare head, leather book bag" },
  "bac-1945": { name: "Hồ Chí Minh 1944 (rừng)", look: "very thin Vietnamese man about 54, thin sparse dark-grey goatee and thin mustache, short dark hair, dark indigo Vietnamese short shirt with cloth buttons down the middle of the chest, indigo trousers" },
  "thu-son": { name: "Tiểu đội trưởng Thu Sơn", look: "lean young Tay fighter about 22, bold eyebrows, confident grin, disguised as a colonial native soldier: plain khaki shirt and khaki shorts, dark puttees, flat round colonial hat, a submachine gun" },
  "em-hong": { name: "Em Hồng", look: "a small Tay village child, short black hair, bright clever eyes, faded indigo shirt and trousers, barefoot, a small bamboo basket" },
  "don-truong": { name: "Đồn trưởng Pháp", look: "French colonial officer about 40, red face, big brown mustache, khaki uniform with a white kepi, brown riding boots" },
  "lao-toan": { name: "Lão đồng chí Toàn ('Phạm Ngũ Lão')", look: "old Dao mountain man about 60, lean and wiry, thin white mustache, dark indigo Dao tunic with a little red embroidery at the collar, indigo head wrap" },
  "quang-thai": { name: "Nguyễn Thị Quang Thái", look: "Vietnamese woman about 25, gentle oval face, black hair in a low bun, white ao dai over black trousers" },
  "truong-chinh": { name: "Trường Chinh", look: "thin Vietnamese man about 37, round wire-rimmed glasses, hair combed back, brown peasant shirt" },
};
const REF = (k) => (k === "giap-1940" ? "ref-giap-1940-aocanh.jpg" : `ref-${k}.jpg`); // 2026-12-02: teacher redrawn in ao canh
const REVERED = ["vo-nguyen-giap", "giap-1940", "bac-1945", "quang-thai", "truong-chinh"];

const STYLE = "Create a NEW image. Use the first attached cartoon image ONLY as the art-style reference: copy ONLY its drawing style, NEVER its content: do not copy any people, children, buildings, gates, trees or pink blossoms from it. Drawing style: a simple TV-cartoon look, big heads, simplified bodies, round white eyes with black dot pupils, bold simple eyebrows, simple line nose, simple mouth, very flat solid colours, thick uniform black outlines, no shading, no gradients, no texture, bright even light. Colours vivid and eye-catching like a bright TV cartoon (blue sky with white clouds for day scenes, fresh green mountains, rich warm wood browns, indigo blue clothes, khaki, pink/orange accents, pure black), strong clean contrast, no pale or washed-out areas. Night and sad scenes stay flat too: flat navy sky, flat yellow lamp light, flat white moonlight. ";
const CAST = "The other attached images are APPROVED character sheets: draw those characters with EXACTLY the same face, hair and clothes as in their sheets (do not copy the sheet layout or the beige background). ";
const RESPECT = " Revered Vietnamese figures (the man with wavy hair parted to the side, the thin man with the dark-grey goatee, the woman in the white ao dai, the man with round glasses): draw their faces clearly and recognisably like their sheets, calm and dignified, mouth closed unless speaking, no sweat drops, no silly or comic faces.";
const END = " Characters large in the frame (about 60% of the frame height) unless the shot is a wide view; frame full edge to edge with period details, three depth layers. Every person has EXACTLY two arms and two hands. Historically accurate for northern Vietnam 1940-1945: no modern objects. Vietnamese fighters of 1944 have NO uniforms (unless the prompt says they are disguised): they dress like villagers. No flags at all, EXCEPT the Vietnamese red flag with one yellow five-pointed star when the prompt asks for it. Vietnamese people wear ordinary 1940s Vietnamese clothes, never Chinese-style frog buttons. No blood, no wounds, no gore. NO pink or white blossoms anywhere: no cherry trees, no peach trees, no flowering trees, no falling petals. No text, no letters, no numbers, no captions, no watermark anywhere; any sign, board, paper, stamp, book page or document is BLANK or shows ONLY plain wavy grey lines, never letters, never fake words. Generate exactly 1 image, vertical 9:16.";
const TOP = " Keep the top quarter of the frame simple (sky, plain wall, mist or darkness), room for a big title.";
const NOBODY = " Nobody in the scene: no people, no figures, no faces.";
const NOGIAP = " The man with wavy hair parted to the side is NOT in this scene.";
// people & places (constants so every scene matches)
const VM = "Vietnamese guerrilla fighters of 1944 dressed like the Tay, Nung and Dao villagers they came from: loose faded indigo or plain brown peasant shirts and trousers, indigo head scarves or bare heads, cloth belts, barefoot or in rubber sandals, a few old rifles and long old flintlock muskets; NO uniforms, NO helmets, NO caps";
const DONG = "colonial native militia soldiers ('linh dong'): dark indigo shirts and trousers, legs wrapped in dark puttees, flat conical hats covered with indigo cloth with a white rim and a small round white dot on the top, old rifles";
const KHODO = "colonial native soldiers ('linh kho do'): khaki shirts and shorts with a wide RED cloth sash around the waist, dark puttees, flat round colonial hats, rifles";
const FORT_PK = "the small French post of Phai Khat: a brick village house with a tiled roof taken over as a fort, a 2-metre bamboo palisade with two gates and a bamboo watchtower, a dusty yard, a wooden gun rack against the wall, inside a Tay village of about ten stilt houses beside a stream, green rice fields in front and low green hills behind, northern Vietnam, winter 1944";
const FORT_NN = "the French post of Na Ngan: a strong wooden stilt house on a hilltop surrounded by several rings of bamboo fences and a ditch, a bamboo watchtower, a path coming down a hillside, crossing a stream and climbing to the gate, misty early morning, northern Vietnam, winter 1944";
const FOREST = "the deep Tran Hung Dao forest of Cao Bang: tall old trees, ferns, mist between the trunks, a few small bamboo huts with leaf roofs on a slope, winter 1944";
const WOMEN = "three young Vietnamese women fighters in indigo Tay clothes and head scarves, rifles on their shoulders and cartridge belts";
const HANOI = "Hanoi in May 1940: yellow French colonial buildings, tamarind trees, a tram line, red flame trees (phoenix flowers, red leaves-like flowers, NOT pink)";

// [image prompt, characters[]] in script order (104 scenes)
const S = [
  // ── Hook
  /* 1 */ [`Wide view in ${FOREST}: thirty-four ${VM} stand in two rows among the trees at dusk; the man with wavy hair parted to the side stands in front facing them; mist and long shadows.` + TOP, ["vo-nguyen-giap"]],
  /* 2 */ [`Close-up: a row of very old long flintlock muskets ('sung kip') with wooden stocks bound with wire, leaning against a tree trunk; rough hands of a fighter in an indigo sleeve hold one of them.` + NOBODY.replace("no faces", "only hands"), []],
  /* 3 */ [`Close-up top view: exactly twenty brass rifle bullets lined up in one neat row on a piece of indigo cloth on a wooden plank, an old rifle lying next to them; a single candle flame.` + NOBODY, []],
  /* 4 */ [`A colonial Hanoi classroom: the young teacher in a short white ao canh shirt and long dark brown trousers stands at a blackboard holding chalk, a history book open in his other hand; rows of wooden student desks; the blackboard shows only a few chalk wavy lines and a simple drawn map shape (no letters).` + TOP, ["giap-1940"]],
  /* 5 */ [`${FORT_PK.replace("small French post of Phai Khat", "a French colonial post")}: seen from outside, a watchtower with a native sentry holding a rifle, the bamboo palisade, behind it the fort house; a French officer in a white kepi stands in the yard with hands on his hips.` + TOP, ["don-truong"]],
  /* 6 */ [`Night in ${FOREST}: around a small campfire ${VM} sit and wait, hugging their old muskets, looking at the fire; the man with wavy hair parted to the side sits among them, thinking.`, ["vo-nguyen-giap"]],
  /* 7 */ [`Two small French forts on two green hills, seen from far above; a big red curved arrow from the forest hits the first fort, then a second arrow to the second fort; tiny flat cartoon style.` + TOP + NOBODY, []],
  /* 8 */ [`A line of ${VM} walking out of the forest along a mountain path at sunset, all smiling, each carrying two or three rifles on their shoulders; the Vietnamese red flag with one yellow star at the front.`, []],
  /* 9 */ [`Close-up: a hand in a khaki sleeve holds up a small typed sheet of paper (only wavy grey lines) with a big round RED stamp next to a scribbled signature, in front of a bamboo fort gate; a native sentry's face behind it looks at the paper.` + NOGIAP, []],
  /* 10 */ [`Close-up on a wooden table: a sweet potato cut in half; the flat cut face is carved into a round stamp pattern (no letters), next to a small dish of red ink and a stamped sheet of paper with a red round mark; a small knife.` + NOBODY, []],
  /* 11 */ [`Close-up portrait: the man with wavy hair parted to the side in the misty forest, looking straight at the viewer with calm thinking eyes, one finger on his chin; a big blank sheet of paper and a pencil in his hand.` + TOP, ["vo-nguyen-giap"]],
  /* 12 */ [`Very wide view: snowless winter mountains of Cao Bang in 1944, layers of green and blue-grey limestone peaks, mist in the valleys, a tiny trail winding into the forest.` + TOP + NOBODY, []],
  // ── Hồi 1 – Hà Nội 1940
  /* 13 */ [`${HANOI}: a street corner with a yellow tram passing, people in ao dai and conical hats, a rickshaw; the young teacher in a short white ao canh shirt and long dark brown trousers walks with his leather book bag.` + TOP, ["giap-1940"]],
  /* 14 */ [`The gate of a 1940s private secondary school in Hanoi: a yellow colonial building with green shutters, a blank wooden sign board above the gate, students in white shirts with books; the young teacher in a short white ao canh shirt and long dark brown trousers greets them.`, ["giap-1940"]],
  /* 15 */ [`Thought-bubble style picture: the young teacher in a short white ao canh shirt and long dark brown trousers sits at his desk reading by a lamp; above his head a big cloud bubble shows Spanish peasants with pitchforks and muskets hiding in rocky mountains, ambushing Napoleonic French soldiers in tall black hats.`, ["giap-1940"]],
  /* 16 */ [`A quiet 1940s library with tall wooden bookshelves: the young teacher in a short white ao canh shirt and long dark brown trousers reads a huge old encyclopedia open on a table; the open page shows simple drawings of a rifle and a hand grenade, no letters; green desk lamp.`, ["giap-1940"]],
  /* 17 */ [`Afternoon in the classroom: the young teacher in a short white ao canh shirt and long dark brown trousers writes fast on the blackboard full of chalk wavy lines, glancing at a wall calendar; students copy quickly.`, ["giap-1940"]],
  /* 18 */ [`Close-up: at a small wooden desk at night the young teacher's hand folds a short handwritten letter (only wavy lines) into an envelope; an oil lamp, an ink pen; his calm face above, a little sad.`, ["giap-1940"]],
  /* 19 */ [`Hanoi, West Lake at 5 pm, golden light: the young teacher in a short white ao canh shirt and long dark brown trousers strolls slowly along the lakeside path with his hands behind his back like a man taking a walk; the calm wide lake, a pagoda far away.`, ["giap-1940"]],
  /* 20 */ [`Under red flame trees by West Lake: the young teacher in a short white ao canh shirt and long dark brown trousers glances back over his shoulder; behind him far away a man in a dark suit and hat hides his face behind a newspaper (a secret police spy).`, ["giap-1940"]],
  /* 21 */ [`Inside a small modest Hanoi home: the young woman in a white ao dai with her hair in a low bun holds a little toddler girl in her arms by the window, looking out tenderly; a wooden table, a teapot.`, ["quang-thai"]],
  /* 22 */ [`Evening: the young teacher in a short white ao canh shirt and long dark brown trousers stands in a narrow Hanoi lane looking back at a small house with a lit window; the street lamp makes a long shadow; he holds a small suitcase.`, ["giap-1940"]],
  // ── Hồi 2 – 1944
  /* 23 */ [`Cao Bang 1944: the man with wavy hair parted to the side, in an off-white short shirt, walks along a narrow trail between huge limestone mountains and jungle, a small cloth bag on his shoulder, mist.` + TOP, ["vo-nguyen-giap"]],
  /* 24 */ [`A busy hidden forge in the mountains: ${VM} hammer red-hot iron into spear heads, repair old muskets, carry bundles of spears; sparks fly; everyone eager.`, []],
  /* 25 */ [`A forest path near the Chinese border: the thin man with the dark-grey goatee in indigo walks out of the mist with a walking stick and a small bag; two young fighters welcome him.` + TOP, ["bac-1945"]],
  /* 26 */ [`Inside a bamboo hut lit by daylight: the thin man with the dark-grey goatee sits on a mat and explains, one hand raised calmly; several cadres in indigo and the man with wavy hair parted to the side listen around a low table with a hand-drawn map (no letters).`, ["bac-1945", "vo-nguyen-giap"]],
  /* 27 */ [`A flat cartoon map shape of three small provinces glowing alone in the north, while from all sides many dark arrows (French troops) converge on them.` + NOBODY, []],
  /* 28 */ [`Outside the hut, a group of ${VM} sit on logs with long disappointed faces, spears and muskets lying on the ground; one sighs, one scratches his head.`, []],
  /* 29 */ [`Close-up: the thin man with the dark-grey goatee raises one finger with a small smile, a bright idea, sitting in the bamboo hut.`, ["bac-1945"]],
  /* 30 */ [`Visual metaphor: on a low bamboo table, many scattered small piles of guns and many small pebbles (people) are swept by two hands into one single strong tight bundle tied with a red cord.` + NOBODY.replace("no faces", "only hands"), []],
  /* 31 */ [`Inside the bamboo hut: the thin man with the dark-grey goatee turns to the man with wavy hair parted to the side and asks him a question, open hand toward him.`, ["bac-1945", "vo-nguyen-giap"]],
  /* 32 */ [`Close-up: the man with wavy hair parted to the side answers firmly, nodding, determined eyes, hand on his chest; inside the bamboo hut.`, ["vo-nguyen-giap"]],
  /* 33 */ [`Night inside a dark cold bamboo hut with no lamp, flat navy darkness and a little white moonlight through the slats: several men lie on the bamboo floor, each with his head on a hard wooden log as a pillow; the thin man with the dark-grey goatee talks, the man with wavy hair parted to the side listens.`, ["bac-1945", "vo-nguyen-giap"]],
  /* 34 */ [`Visual metaphor: a small bamboo hut stands firmly on top of many open hands of villagers (Tay, Nung, Dao) holding it up like a foundation; the thin man with the dark-grey goatee stands beside it pointing to the hands.`, ["bac-1945"]],
  /* 35 */ [`Close-up: a simple paper calendar page on a bamboo wall with one month circled in red (only numbers drawn as dots, no digits), next to it the thin man with the dark-grey goatee holds up one finger, serious.` + TOP, ["bac-1945"]],
  /* 36 */ [`The thin man with the dark-grey goatee writes with a brush on a sheet of paper on a low table: he adds two more words at the front of a short line (only wavy black strokes, no letters); the man with wavy hair parted to the side watches.`, ["bac-1945", "vo-nguyen-giap"]],
  /* 37 */ [`A wooden name board hanging between two forest trees, a long BLANK board, a little red cloth on top; ${VM} look up at it.`, []],
  /* 38 */ [`Visual metaphor: an old wooden balance scale on a stump: on the heavy lower side sits a stack of leaflets and a small speaking cone (propaganda), on the light upper side a single rifle.` + NOBODY, []],
  /* 39 */ [`Visual metaphor at dawn: in a misty forest, a fighter's shadow appears on the EAST side of a hill while a French soldier with binoculars on the WEST side looks the wrong way; flat cartoon.` + NOGIAP, []],
  // ── Hồi 3 – thành lập, chuẩn bị
  /* 40 */ [`${FOREST}, 22 December 1944, late afternoon: a small clearing, a Vietnamese red flag with one yellow star on a bamboo pole; villagers of Tay, Nung and Dao groups gather around.` + TOP, []],
  /* 41 */ [`Close-up: two hands open a small crumpled paper cigarette pack; inside is a tightly folded small letter (only wavy lines); the man with wavy hair parted to the side looks at it.`, ["vo-nguyen-giap"]],
  /* 42 */ [`The founding ceremony in the forest clearing: thirty-four ${VM} stand in three neat rows under the red flag with one yellow star, right hands raised for an oath; the man with wavy hair parted to the side stands in front reading from a sheet.`, ["vo-nguyen-giap"]],
  /* 43 */ [`Close-up of the fighters' faces in a row, mouths open shouting together, raised fists, the red flag with one yellow star above; birds fly up from the trees.`, []],
  /* 44 */ [`Evening around a campfire in the forest: the fighters eat plain white rice from bowls, no vegetables, no salt, smiling; behind them their old flintlock muskets lean on a tree, and one dreams of a shiny new rifle in a thought bubble.`, []],
  /* 45 */ [`Close-up: a fighter counts his few bullets in his open palm by firelight, worried; behind him the man with wavy hair parted to the side looks at a rough map drawn on paper (no letters).`, ["vo-nguyen-giap"]],
  /* 46 */ [`A jungle road: a small French patrol of native soldiers marches by; one soldier opens his ammunition pouch: it holds only a few bullets; seen from a bush where a fighter hides.`, []],
  /* 47 */ [`The man with wavy hair parted to the side places a stone on a fort drawn on a hand-made map on the ground with a stick, surrounded by squad leaders in indigo leaning in.`, ["vo-nguyen-giap"]],
  /* 48 */ [`Wide view of ${FORT_PK}, late afternoon, seen from the hill behind the village; a blank wooden name board at the village gate.` + TOP + NOBODY.replace("no people, no figures, no faces", "only tiny far-away soldiers in the yard"), []],
  /* 49 */ [`Irony: a fighter in indigo peeks from behind a tree at the fort, which is HIS OWN family house with the tiled roof; colonial soldiers hang laundry on his family's porch; he facepalms.`, []],
  /* 50 */ [`The small Tay village child walks bravely toward the fort gate carrying a small basket with a long loaf of bread and a bottle of rice wine; the bamboo palisade and the watchtower ahead.`, ["em-hong"]],
  /* 51 */ [`Inside the fort: the small village child hands the bread and the wine bottle to the red-faced French officer with a big mustache sitting at a table; the child's eyes look sideways at the gun rack.`, ["em-hong", "don-truong"]],
  /* 52 */ [`Night: the small village child slips out through a gap in the bamboo hedge of the village under a white moon and whispers to a fighter in indigo hiding in the bushes.`, ["em-hong"]],
  /* 53 */ [`Inside the fort at dinner time: colonial native soldiers sit eating rice at a long table, and ALL their rifles stand together in a wooden gun rack against the far wall, out of reach; seen from the doorway.` + NOGIAP, []],
  /* 54 */ [`Close-up: an old round clock face drawn on a wooden plank showing 5 o'clock (hands only, no digits), next to a pot of steaming rice.` + NOBODY, []],
  /* 55 */ [`Split view: on the left a group of 'militia' walks into a village in bright late afternoon; on the right the same village under a dark night sky with the fighters slipping away into the hills.` + NOGIAP, []],
  /* 56 */ [`In a forest camp: villagers hand over folded indigo militia uniforms; young women in indigo sit sewing indigo cloth onto flat conical hats, adding a white rim and a white dot on top.`, []],
  /* 57 */ [`At a wooden table in a bamboo hut, the man with wavy hair parted to the side types on an old black 1940s typewriter, a stack of small blank forms beside him (only wavy lines).`, ["vo-nguyen-giap"]],
  /* 58 */ [`Close-up: a fighter carves a round stamp into the cut face of a sweet potato with a small knife, then presses it on red ink and stamps a typed paper: a bright red round mark.` + NOBODY.replace("no faces", "only hands"), []],
  /* 59 */ [`Visual metaphor: a sturdy wooden fort gate with a big padlock; a stranger in rags is blocked outside, but a man in a militia uniform walks up and the gate swings open by itself with a welcoming light.`, []],
  // ── Hồi 4 – Phai Khắt
  /* 60 */ [`${FORT_PK}, 5 pm golden light: a squad of ${DONG}, led by a native sergeant and two native soldiers in khaki, marches confidently along the dirt road into the village.` + TOP, []],
  /* 61 */ [`Close-up of the marching disguised squad: flat indigo-covered conical hats with a white rim and white dot, dark puttees, indigo clothes; in front the lean young fighter in khaki with a submachine gun grins slightly.`, ["thu-son"]],
  /* 62 */ [`Tay villagers peek from behind their stilt-house doors and a rice granary, worried faces, whispering, as the 'militia' squad passes.`, []],
  /* 63 */ [`At the fort gate: the lean young fighter in khaki with a submachine gun holds up a typed paper with a red round stamp in front of the native sentry's nose, chin up, bossy; behind him the disguised squad.`, ["thu-son"]],
  /* 64 */ [`Close-up: the native sentry squints at the red round stamp on the paper, then steps aside with a little salute, opening the bamboo gate.`, []],
  /* 65 */ [`Inside the fort yard: the lean young fighter in khaki shouts an order with his hand cupped to his mouth; soldiers drop their rice bowls and laundry.`, ["thu-son"]],
  /* 66 */ [`Comedy: seventeen colonial native soldiers and a corporal line up obediently in a neat row in the dusty fort yard, standing at attention, waiting for an officer; their rifles still in the rack behind them.`, []],
  /* 67 */ [`The lean young fighter in khaki points his submachine gun sideways at the line of soldiers; the disguised squad around them raises their rifles; the colonial soldiers raise their hands, shocked faces.`, ["thu-son"]],
  /* 68 */ [`Close-up: the wooden gun rack full of rifles standing untouched against the wall of the fort; a lonely spilled rice bowl on the floor in front.` + NOBODY, []],
  /* 69 */ [`The red-faced French officer with a big brown mustache rides a tall reddish-brown horse slowly along the village road toward the fort gate, relaxed, whistling, sunset behind.`, ["don-truong"]],
  /* 70 */ [`Under the eaves of the fort house: the man with wavy hair parted to the side lies flat on the ground with a few fighters, whispering an order, finger on his lips; the horse rider is visible through the gate.`, ["vo-nguyen-giap"]],
  /* 71 */ [`Close-up: a young fighter in indigo with an angry face fires his rifle from behind a post; a small flat muzzle flash.`, []],
  /* 72 */ [`The empty fort yard at dusk: a white kepi lies alone in the dust, and a riderless saddle; a frightened reddish-brown horse runs away out of the gate; no bodies.` + NOBODY, []],
  /* 73 */ [`Many years later: an old study at night, an old fountain pen writes on a page of a memoir notebook (only wavy lines); a desk lamp; the hand of an older man.` + NOBODY.replace("no faces", "only a hand"), []],
  /* 74 */ [`Visual metaphor: the man with wavy hair parted to the side stands between two paths: on one side a pile of weapons, on the other side a crowd of villagers and ex-soldiers smiling; he looks toward the people.`, ["vo-nguyen-giap"]],
  /* 75 */ [`A small wooden table clock or a pocket watch held in a hand showing the minute hand moved only a little (no digits), the empty fort yard behind, fighters carrying rifles out quickly.` + NOGIAP, []],
  /* 76 */ [`Close-up: a sheet of paper nailed on the fort gate post (only wavy lines, no letters), fluttering in the evening wind; the empty fort behind.` + NOBODY, []],
  /* 77 */ [`Joyful exchange: fighters hand their old flintlock muskets to local villagers and proudly hold new modern rifles; one fighter shakes an almost empty ammunition box and frowns.`, []],
  // ── Hồi 5 – Nà Ngần
  /* 78 */ [`Night march: a long line of fighters in ${DONG.replace("colonial native militia soldiers ('linh dong'): ", "")} walks along a mountain path under the stars, carrying rifles; a blank wooden road marker post by the path.` + TOP, []],
  /* 79 */ [`Close-up: fighters put on khaki and indigo uniforms taken from the fort, adjusting the flat conical hats and puttees, grinning at each other in the forest.`, []],
  /* 80 */ [`Early morning: three 'prisoners' walk in front of the disguised squad, their elbows tied behind their backs with a rope; the squad 'escorts' them with rifles.`, ["lao-toan"]],
  /* 81 */ [`Close-up: the old Dao mountain man with a thin white mustache, elbows loosely tied with rope, gives the viewer a sly wink; two younger villagers tied behind him hide a smile.`, ["lao-toan"]],
  /* 82 */ [`${FORT_NN}: the disguised squad crosses the stream talking loudly and laughing on purpose, pushing the three tied 'prisoners' in front so the sentry on the watchtower can see them.`, ["lao-toan"]],
  /* 83 */ [`At the gate of the hill fort: a fighter in disguise offers a cigarette to the native sentry in khaki with a red sash and lights it for him with a match; the sentry smiles.`, []],
  /* 84 */ [`Comedy: several ${KHODO} rush out of the fort gate and crowd around the three tied 'prisoners', pointing and asking curiously, excited faces; the old Dao man keeps a straight face.`, ["lao-toan"]],
  /* 85 */ [`Inside the hill fort in the morning: an empty officer's chair and a French white kepi on a hook (the officers are away); soldiers fold blankets and wash their faces in basins; rifles in the gun rack.`, []],
  /* 86 */ [`The lean young fighter in khaki and another fighter suddenly point their guns at the soldiers inside the fort, shouting; the soldiers freeze with towels and blankets in their hands.`, ["thu-son"]],
  /* 87 */ [`Close-up: a desk in the fort with a knocked-over chair, a pistol on the floor and a native sergeant's hat fallen beside it; no body.` + NOBODY, []],
  /* 88 */ [`The fort yard: ${KHODO} kneel and stand with hands up, surrendering; a fighter waves the Vietnamese red flag with one yellow star in the middle of the yard; one fighter shows a small bandage on his finger.`, []],
  // ── Hồi 6 – Hệ quả
  /* 89 */ [`In the fort yard: ${WOMEN} stand and speak warmly to a group of seated ex-soldiers in khaki with red sashes, who listen in surprise.`, []],
  /* 90 */ [`A fighter at a small table hands a paper pass (only wavy lines) and a few old coins to an ex-soldier who bows with thanks; others queue to go home.`, []],
  /* 91 */ [`Close-up: a hand gives a small cloth bag of coins to another hand; a small paper note of debt beside it, and a rifle drawn as a little picture on the note.` + NOBODY.replace("no faces", "only hands"), []],
  /* 92 */ [`Happy column of fighters leaving the hill fort in the morning sun, each carrying two or three rifles on the shoulders, singing; villagers and ex-soldiers wave goodbye from the hill.`, []],
  /* 93 */ [`A rest stop on a mountain trail: fighters eat one rice ball each, laughing; one fighter raises two fingers for 'two battles' and one finger for 'one meal', joking.`, []],
  /* 94 */ [`Two days later in the Tay village: a French officer and native soldiers question a row of villagers (old men, women, a child); all the villagers stand calmly with the same blank innocent face and shrug.`, []],
  // ── Hồi 7 – Tin dữ
  /* 95 */ [`April 1945, a secret meeting in a village house: the man with wavy hair parted to the side meets the thin man with round glasses; they clasp hands warmly; other cadres sit around a low table.` + TOP, ["vo-nguyen-giap", "truong-chinh"]],
  /* 96 */ [`Close-up: the thin man with round glasses speaks quietly with a sad face, eyes lowered, hand on the other man's shoulder.`, ["truong-chinh"]],
  /* 97 */ [`Close-up: the man with wavy hair parted to the side, stunned, frozen, his eyes wide and wet, a cup of tea slipping in his hand; muted colours, plain dark background.`, ["vo-nguyen-giap"]],
  /* 98 */ [`Hoa Lo prison in Hanoi at night: a bare narrow cell with a stone wall and an iron-barred window letting in a beam of white moonlight onto an empty wooden plank bed; on the bed lie a neatly folded white ao dai and a small hair comb.` + NOBODY, []],
  // ── Kết
  /* 99 */ [`The man with wavy hair parted to the side stands on a hilltop in Cao Bang at dawn, looking over the misty mountains, thoughtful, wind in his hair.` + TOP, ["vo-nguyen-giap"]],
  /* 100 */ [`Three objects on a wooden table in warm light: a small bamboo basket with a loaf of bread, a sweet potato stamp with red ink, and a tiny wooden model of a Tay stilt-house village.` + NOBODY, []],
  /* 101 */ [`The forest clearing: the long wooden name board hanging between two trees (BLANK) above the red flag with one yellow star; the man with wavy hair parted to the side and the thin man with the dark-grey goatee stand under it.`, ["vo-nguyen-giap", "bac-1945"]],
  /* 102 */ [`A huge army of Vietnamese soldiers marching in long columns through mountains in 1950 (green-brown uniforms, leaf camouflage on hats, rifles), seen from high above, filling the frame.` + TOP, []],
  /* 103 */ [`A flat cartoon map shape of northern Vietnam's border: a big fortress drawn at one point, but a small red spark explodes at a tiny small post nearby instead; a question-mark-shaped wisp of smoke (no letters).` + NOBODY, []],
  /* 104 */ [`The man with wavy hair parted to the side, a bit older (1950), in a plain olive-brown army jacket, leans over a map table by lamplight in a bamboo hut, thinking, pencil in hand.`, ["vo-nguyen-giap"]],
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
lines[103] = tts[103]; // câu chào: dùng câu đang đọc

const job = (id, [image, chars]) => ({ id, refs: ["ref-style-2.jpg", ...chars.map(REF)], prompt: STYLE + (chars.length ? CAST : "") + image + (chars.some((c) => REVERED.includes(c)) ? RESPECT : "") + END });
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
for (const n of [1, 4, 35]) scenes[n - 1].titleSize = 92;

// camera accents (src/camera.py)
const Z = (x, y, z, t = 0) => ({ t, x, y, z });
const PUNCH = (x, y, z, shake) => ({ path: [Z(0.5, 0.5, 1), Z(x, y, z, 0.45), Z(x, y, z * 1.03, 1)], ease: "out", ...(shake ? { shake: { at: shake, dur: 0.4, amp: 0.006 } } : {}) });
const WHIP = (dir) => ({ whip: { dir, dur: 0.3 }, path: [Z(0.5, 0.5, 1.07), Z(0.5, 0.5, 1, 1)] });
const BLACK = (s) => ({ black: s, path: [Z(0.5, 0.5, 1), Z(0.5, 0.5, 1.06, 1)] });
const SHAKE = { path: [Z(0.5, 0.5, 1.05), Z(0.5, 0.5, 1, 1)], shake: { at: 0.2, dur: 0.5, amp: 0.01 } };
const CAMERA = {
  10: PUNCH(0.5, 0.5, 1.4), 13: WHIP("right"), 23: WHIP("left"), 35: PUNCH(0.5, 0.45, 1.3), 58: PUNCH(0.5, 0.55, 1.35),
  60: WHIP("right"), 66: PUNCH(0.5, 0.55, 1.3), 71: SHAKE, 78: WHIP("left"), 87: SHAKE, 95: BLACK(0.4),
};
// AI clips (2026-12-02, Omni 1.2 Flash 4 s, người dùng: "tập trung vào đoạn đầu", "làm hết video luôn"):
// prompt videos/v2/omni-prompts.json, clip gốc videos/v2/<id>-omni.mp4 (s001, s020 = 2 clip nối từ khung cuối), bản dùng videos/<id>.mp4.
// Hook chớp trước cảnh đánh: s007 = ảnh + clip s067 rồi cắt sang s086 giữa câu; s008 = ảnh + clip s092.
// Ảnh gốc của s007 (bản đồ) / s008 giữ ở images/_thay/. Tốc độ gốc (clipSpeed "original").
const OMNI_IDS = ["s001", "s003", "s004", "s006", "s009", "s011", "s015", "s020", "s021", "s067", "s086", "s092"];
const FLASH = { s007: "s067", s008: "s092" };
fs.mkdirSync(DIR + "videos", { recursive: true });
fs.mkdirSync(DIR + "images/_thay", { recursive: true });
const CLIPS = [];
for (const id of OMNI_IDS) if (fs.existsSync(DIR + `videos/v2/${id}-omni.mp4`)) {
  fs.copyFileSync(DIR + `videos/v2/${id}-omni.mp4`, DIR + `videos/${id}.mp4`); CLIPS.push(id);
}
for (const [id, src] of Object.entries(FLASH)) {
  if (!fs.existsSync(DIR + `images/_thay/${id}.jpg`)) fs.copyFileSync(DIR + `images/${id}.jpg`, DIR + `images/_thay/${id}.jpg`);
  fs.copyFileSync(DIR + `images/${src}.jpg`, DIR + `images/${id}.jpg`);
  fs.copyFileSync(DIR + `videos/v2/${src}-omni.mp4`, DIR + `videos/${id}.mp4`); CLIPS.push(id);
}
scenes[6].shots = [{ image: "s086", at: 0.5 }];
for (const id of CLIPS) scenes[Number(id.slice(1)) - 1].video = "omni";
for (const [n, c] of Object.entries(CAMERA)) if (!CLIPS.includes("s" + String(n).padStart(3, "0"))) scenes[n - 1].camera = c;

const SLUG = "1944-phai-khat-na-ngan";
const project = {
  title: "1944 – Phai Khắt, Nà Ngần",
  series: "Series Võ Nguyên Giáp – Tập 1",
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
// BLANK cần chèn chữ sau khi có ảnh: s014 bảng trường (THĂNG LONG), s037 + s101 bảng tên đội (ĐỘI VIỆT NAM TUYÊN TRUYỀN GIẢI PHÓNG QUÂN),
// s048 bảng làng (PHAI KHẮT), s078 cột mốc (NÀ NGẦN). Để trống có chủ đích: giấy đi tuần, thư, chỉ thị, giấy cấp cho tù binh, trang hồi ký.
