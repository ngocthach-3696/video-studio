// usage: node build-project.mjs  -> project.json (narration + titles from kich-ban.md, image prompts below)
//        and flow-jobs.json (one Flow job per scene: refs to attach + full prompt).
// Scene k = k-th numbered line of kich-ban.md = line k of tts-ngat-nhip.txt (103 scenes). Lines 1, 69, 76 = real voice of Bác (audio copied from music/bac-*.mp3).
// Style 2026-11-18: every image attaches ref-style-2.jpg + approved character sheets (uploaded as ref-<key>.jpg).
// Bác: bac-1945 (indigo shirt, = 1942 sheet) until he reaches Hanoi; bac-badinh (pale khaki suit) from 2/9/1945 on.
// Blank signs to letter later (Alegreya SC Bold): s025 CÔN MINH, s050 NÀ LỪA, s066 HÀNG NGANG, s072 banner (chờ người dùng chọn chữ).
import fs from "node:fs";
import { fileURLToPath } from "node:url";
const DIR = fileURLToPath(new URL(".", import.meta.url));

const characters = {
  "bac-1945": { name: "Hồ Chí Minh 1945 (rừng)", look: "very thin Vietnamese man about 55, thin sparse dark-grey goatee and thin mustache, short dark hair, dark indigo Vietnamese short shirt with cloth buttons down the middle of the chest, indigo trousers" },
  "bac-badinh": { name: "Hồ Chí Minh từ 2/9/1945", look: "very thin Vietnamese man about 55, thin sparse dark-grey goatee, pale khaki high-collar jacket with four pockets, khaki trousers, rubber-tyre sandals" },
  "vo-nguyen-giap": { name: "Võ Nguyên Giáp", look: "Vietnamese man about 34, wavy black hair parted to the side, off-white short cotton shirt, dark brown trousers" },
  "allison-thomas": { name: "Thiếu tá Allison Thomas", look: "tall lean American officer about 30, light-brown hair, khaki shirt with rolled sleeves, khaki side cap, pistol holster" },
  "paul-hoagland": { name: "Y tá Paul Hoagland", look: "young American medic about 22, sandy hair, freckles, olive-green uniform, white armband with a red cross, medic bag" },
  "rudolph-shaw": { name: "Trung úy phi công Rudolph Shaw", look: "American pilot about 25, square jaw, brown leather flight jacket with fur collar, leather flying helmet with goggles, yellow life vest" },
  "chennault": { name: "Tướng Claire Chennault", look: "American general about 55, craggy tanned face, heavy black eyebrows, khaki officer uniform with tie, peaked cap" },
  "cu-lang-tay": { name: "Cụ lang người Tày", look: "old Tay herbal healer about 70, sparse white beard, indigo tunic and turban, basket of roots on his back" },
  "y-ta-viet-cuong": { name: "Y tá Việt Cường", look: "young Vietnamese nurse about 20, short black hair, brown peasant shirt, small wooden medical box" },
};
const REF = (k) => `ref-${k}.jpg`;
const REVERED = ["bac-1945", "bac-badinh", "vo-nguyen-giap"];

const STYLE = "Create a NEW image. Use the first attached cartoon image ONLY as the art-style reference: copy ONLY its drawing style, NEVER its content: do not copy any people, children, buildings, gates, trees or pink blossoms from it. Drawing style: a simple TV-cartoon look, big heads, simplified bodies, round white eyes with black dot pupils, bold simple eyebrows, simple line nose, simple mouth, very flat solid colours, thick uniform black outlines, no shading, no gradients, no texture, bright even light. Colours vivid and eye-catching like a bright TV cartoon (blue sky with white clouds for day scenes, fresh green mountains, rich warm wood browns, indigo blue clothes, khaki, pink/orange accents, pure black), strong clean contrast, no pale or washed-out areas. Night and sad scenes stay flat too: flat navy sky, flat yellow lamp light, flat white moonlight. ";
const CAST = "The other attached images are APPROVED character sheets: draw those characters with EXACTLY the same face, hair and clothes as in their sheets (do not copy the sheet layout or the beige background). ";
const RESPECT = " The thin man with the dark-grey goatee and the man in the off-white shirt are revered Vietnamese leaders: draw their faces clearly and recognisably like their sheets, calm and dignified, mouth closed unless speaking, no sweat drops, no silly or comic faces; the thin man's goatee and hair stay dark grey-black, not white (unless the prompt says he is old).";
const END = " Characters large in the frame (about 60% of the frame height) unless the shot is a wide view; frame full edge to edge with period details, three depth layers. Every person has EXACTLY two arms and two hands. Historically accurate for northern Vietnam and southern China in 1944-1945: no modern objects (except in a scene explicitly set today). American soldiers wear plain 1940s US Army khaki or olive uniforms with NO patches, NO insignia, NO letters, NO American flags. No flags at all, EXCEPT the Vietnamese red flag with one yellow five-pointed star when the prompt asks for it. Vietnamese people wear ordinary 1940s Vietnamese clothes, never Chinese-style frog buttons. NO pink or white blossoms anywhere: no cherry trees, no peach trees, no flowering trees, no falling petals. No text, no letters, no numbers, no captions, no watermark anywhere; any sign, banner, board, paper, photo signature, book page or document is BLANK or shows ONLY plain wavy grey lines, never letters, never fake words. Generate exactly 1 image, vertical 9:16.";
const NOBAC = " The thin man with the grey goatee is NOT in this scene: nobody here has a goatee.";
const TOP = " Keep the top quarter of the frame simple (sky, plain wall, mist or darkness), room for a big title.";
const NOBODY = " Nobody in the scene: no people, no figures, no faces.";
const HUT = "a small bamboo stilt hut with split-bamboo walls and a palm-leaf thatch roof in the jungle of Tan Trao, northern Vietnam, 1945";
const BED = "a low bamboo bed with a thin grey blanket";
const PHOTO = "a black-and-white portrait photograph of the American general (the man with the craggy face and peaked cap from his sheet), with one loose dark ink signature scribble across the bottom corner (a scribble, not letters)";
const BADINH = "Ba Dinh square in Hanoi on 2 September 1945, a sunny day: a simple wooden stage draped with red cloth, an old 1940s microphone on a stand, many Vietnamese red flags with one yellow star, a huge crowd in white shirts, brown clothes, conical hats and ao dai";
// 2026-12-01 người dùng: "xem lại trang phục bộ đội Việt Nam thời đó… màu chưa đúng": 1945 Viet Minh / Liberation Army had no uniform.
const VM = "dressed like the villagers they came from: loose faded indigo-dyed or plain brown peasant shirts and trousers, indigo head scarves or bare heads, a few conical palm-leaf hats, cloth belts with small ammo pouches, barefoot or in rubber sandals, old mixed rifles; NO matching uniforms, NO olive-green or khaki clothes, NO helmets, NO pith helmets, NO caps with visors, NO badges or stars on clothes";
const AMS = "American soldiers in plain 1945 khaki uniforms";

// [image prompt, characters[], extra refs[]] in script order (103 scenes)
const S = [
  // ── Hook
  /* 1 */ [`${BADINH}; wide view from behind the crowd toward the stage: the thin man with the dark-grey goatee in a pale khaki suit stands at the microphone reading a sheet of paper; flags waving over the sea of heads.` + TOP, ["bac-badinh"]],
  /* 2 */ [`Close-up on the stage at Ba Dinh: the thin man's hands hold a typed sheet of paper (only wavy grey lines) in front of an old 1940s microphone; his calm face above, red flags with a yellow star behind.`, ["bac-badinh"]],
  /* 3 */ [`A flat cartoon world map spread on an old wooden desk: a red dotted line runs from the small S-shaped Vietnam across the Pacific Ocean to the east coast of North America; at each end of the line lies a small sheet of paper.` + NOBODY, []],
  /* 4 */ [`An 18th-century American hall with red brick walls and a tall white-framed window: on a wooden desk lies an old parchment scroll with a feather quill and an inkwell, candlelight.` + TOP + NOBODY, []],
  /* 5 */ [`Wide view: dark grey jet bombers (no markings) fly low in a grey sky over green rice fields and a northern Vietnamese village; far away columns of black smoke rise; in the foreground a Vietnamese farmer in a conical hat looks up, frightened.` + TOP, []],
  /* 6 */ [`Blue summer sky over green jungle mountains of Tuyen Quang: several white parachutes float down, each carrying a tiny American soldier in khaki; below, Vietnamese guerrillas ${VM} point up at them in surprise.`, []],
  /* 7 */ [`Inside ${HUT}: the thin man with the dark-grey goatee lies feverish on ${BED}, eyes closed; the young American medic with freckles kneels beside him, opening his medic bag and holding a small brown medicine bottle, worried.`, ["bac-1945", "paul-hoagland"]],
  /* 8 */ [`A jungle clearing: the tall American officer in a khaki side cap sits at a 1940s field radio set with headphones, tapping a morse key; beside him wooden crates are open, full of rifles; Vietnamese guerrillas carry rifles away.`, ["allison-thomas"]],
  /* 9 */ [`Close-up: ${PHOTO} lies on a rough bamboo table, lit by a warm beam of light.` + NOBODY.replace("no faces", "only the face in the photograph"), ["chennault"]],
  /* 10 */ [`Very wide high view: a vast dark-green jungle with misty mountains; deep inside, one tiny bamboo stilt hut; a big silver 1940s twin-engine transport plane (no markings) flies low over the treetops.` + TOP + NOBODY, []],
  /* 11 */ [`Close-up: a handshake between a hand in a khaki sleeve and a thin hand in an indigo sleeve; behind them on a bamboo wall a paper calendar loses its pages, blank pages flying away.` + NOBODY.replace("no faces", "only hands"), []],
  /* 12 */ [`Tan Trao village in summer 1945: bamboo stilt houses, a huge old banyan tree beside a small wooden communal house, green rice fields, a stream, misty green mountains, blue sky with white clouds.` + TOP + NOBODY, []],
  // ── Hồi 1
  /* 13 */ [`Night, 9 March 1945, a French colonial town in Indochina with yellow villas: Japanese soldiers in khaki with bayonets storm the gate of a French barracks; a searchlight beam cuts the navy sky.` + TOP, []],
  /* 14 */ [`Night in the barracks yard: French colonial soldiers in khaki with white kepis stand with hands up; their rifles lie in a pile on the ground; Japanese soldiers guard them with bayonets.`, []],
  /* 15 */ [`Kunming, China, 1945: an American intelligence office in an old wooden building; an American officer in khaki (not the tall officer of the sheets) sits in front of a silent radio set, holding the headphones, a puzzled worried face.`, []],
  /* 16 */ [`A big wall map of Indochina drawn as plain shapes (no labels) covered with small pins connected by red strings to a 1940s telegraph set on a desk; a French officer's kepi lies on the desk.` + NOBODY, []],
  /* 17 */ [`Visual metaphor: an American officer in khaki stands in front of a big blank map of Indochina with a black blindfold over his eyes, arms reaching forward; the map pins have all fallen on the floor; the desk lamp is off.` + NOBAC, []],
  /* 18 */ [`Dusk on a jungle mountainside: an empty white parachute hangs tangled high in a tree; a brown leather pilot helmet lies alone on the ground among ferns.` + NOBODY, []],
  /* 19 */ [`Morning mist in the jungle of northern Vietnam: Viet Minh guerrillas in indigo and brown with old rifles move silently through the trees in a line; their leader points ahead.`, []],
  // ── Hồi 2
  /* 20 */ [`November 1944 over Cao Bang: a silver propeller fighter plane (no markings) trails black smoke and glides low between green limestone peaks; blue sky.` + TOP, []],
  /* 21 */ [`On a forested mountainside the crashed silver fighter plane lies broken among trees, grey smoke rising.` + NOBODY, []],
  /* 22 */ [`The American pilot in the leather flight jacket and yellow life vest floats down under a white parachute over green limestone mountains, holding the straps, eyes wide with relief.`, ["rudolph-shaw"]],
  /* 23 */ [`The American pilot hides behind rocks in the jungle; far behind, a Japanese patrol with rifles searches the valley; in front, two Viet Minh guerrillas in indigo reach him first, one with a finger on his lips.`, ["rudolph-shaw"]],
  /* 24 */ [`Night on a narrow mountain path: Viet Minh guerrillas with a small lantern lead the American pilot uphill toward the border, the stars above.`, ["rudolph-shaw"]],
  /* 25 */ [`Early 1945: the thin man with the dark-grey goatee walks with a bamboo stick along a road toward the old grey stone city gate of Kunming, China; above the gate hangs a big plain wooden plaque facing the viewer (completely BLANK).`, ["bac-1945"]],
  /* 26 */ [`An office in Kunming: an American officer in khaki holds out a fat envelope of money across a wooden table; the thin man with the dark-grey goatee raises one hand politely to decline, smiling gently.`, ["bac-1945"]],
  /* 27 */ [`The thin man with the dark-grey goatee speaks earnestly to an American officer in khaki; on the wall behind them hangs ${PHOTO.replace(", with one loose dark ink signature scribble across the bottom corner (a scribble, not letters)", " in a frame")}.`, ["bac-1945", "chennault"]],
  /* 28 */ [`The office of the American air force general in Kunming, 29 March 1945: the general with the craggy face stands up behind his big wooden desk with small model propeller planes on it, to greet the thin man with the dark-grey goatee who enters.` + TOP, ["chennault", "bac-1945"]],
  /* 29 */ [`The American general shakes hands warmly with the thin man with the dark-grey goatee, grateful; the thin man nods with a calm smile.`, ["chennault", "bac-1945"]],
  /* 30 */ [`At the office door, the thin man with the dark-grey goatee turns back and politely points at a framed portrait photo of the general on the wall; the general raises his heavy eyebrows, surprised and amused.`, ["bac-1945", "chennault"]],
  /* 31 */ [`Close-up: the general's hand signs the bottom corner of a black-and-white portrait photo of himself with a fountain pen, leaving a loose ink scribble (not letters).`, ["chennault"]],
  /* 32 */ [`Still life: an old brass balance scale; on one pan the signed portrait photo of the general, on the other a pile of paper banknotes; the photo side is heavier and sits lower.` + NOBODY.replace("no faces", "only the face in the photograph"), ["chennault"]],
  /* 33 */ [`Inside a village house near the border: the thin man with the dark-grey goatee shows the signed photo to a group of Vietnamese men in different clothes (one in a western suit, one in a long dark gown, one in a peasant shirt) who lean in, amazed.`, ["bac-1945", "chennault"]],
  /* 34 */ [`Close-up: two thin hands in indigo sleeves hold up the signed black-and-white portrait photo of the American general; the ink scribble at the bottom catches the light.`, ["chennault"]],
  /* 35 */ [`The Vietnamese men nod, impressed; one whispers into another's ear; the thin man with the dark-grey goatee stands calm in the middle holding the photo.`, ["bac-1945"]],
  /* 36 */ [`A split picture: the left half grey and dark, a small blank white business card in front of iron prison bars; the right half warm and bright, the signed portrait photo in front of a wooden door wide open to sunlight.` + NOBODY.replace("no faces", "only the face in the photograph"), ["chennault"]],
  // ── Hồi 3
  /* 37 */ [`May 1945, Tan Trao: the thin man with the dark-grey goatee arrives with his bamboo stick under the huge banyan tree beside a small wooden communal house; Tay villagers in indigo welcome him; bamboo stilt houses and green mountains.` + TOP, ["bac-1945"]],
  /* 38 */ [`16 July 1945: three white parachutes float down over a jungle clearing; blue sky, green mountains.` + TOP, []],
  /* 39 */ [`In the clearing: the tall American officer in a khaki side cap lands and gathers his white parachute, two more Americans landing behind him; at the edge of the bushes a small brown deer peeks out curiously.`, ["allison-thomas"]],
  /* 40 */ [`Wide view: about two hundred Vietnamese guerrillas in brown and indigo with old rifles stand lined up at the edge of the clearing, waving; a long BLANK cloth banner hangs between two bamboo poles.` + TOP, []],
  /* 41 */ [`The tall American officer in a khaki side cap walks forward; beside him walks a French officer in khaki with a white kepi and a thin black mustache, looking around stiffly; guerrillas watch behind.`, ["allison-thomas"]],
  /* 42 */ [`The thin man with the dark-grey goatee looks calmly at the French officer with the white kepi, a small knowing smile, one hand gesturing gently toward him; the Frenchman stiffens, nervous; the tall American officer turns, surprised.`, ["bac-1945", "allison-thomas"]],
  /* 43 */ [`The French officer with the white kepi walks away down a jungle path between two Vietnamese guerrillas, looking back over his shoulder, sulky.` + NOBAC, []],
  /* 44 */ [`Inside a bamboo hut: the tall American officer sits at a field radio, tapping the morse key, a sheet of paper with wavy lines beside him, a confident smile.`, ["allison-thomas"]],
  /* 45 */ [`The thin man with the dark-grey goatee talks, opening his arms wide; the tall American officer writes in a small notebook; above the thin man a thought bubble shows many tiny khaki soldiers being welcomed and one white French kepi with a big red cross over it.`, ["bac-1945", "allison-thomas"]],
  /* 46 */ [`Late July 1945: the young American medic with freckles lands under a white parachute, clutching his medic bag with a red cross; other parachutes behind him over the jungle.`, ["paul-hoagland"]],
  /* 47 */ [`Supply drop: wooden crates under small parachutes fall into the clearing; Vietnamese guerrillas run to open them, lifting out rifles, a bazooka and grenades, delighted.` + TOP, []],
  /* 48 */ [`A jungle clearing: the tall American officer demonstrates how to hold a carbine; a row of young Vietnamese guerrillas in brown copy him attentively with their own rifles.`, ["allison-thomas"]],
  // ── Hồi 4
  /* 49 */ [`At the door of ${HUT}: the thin man with the dark-grey goatee holds his forehead, swaying, dizzy and pale; a young cadre in brown rushes to hold his arm.`, ["bac-1945"]],
  /* 50 */ [`${HUT} beside a small stream deep in the forest, late afternoon; on a wooden post at the path stands a plain wooden signboard facing the viewer (completely BLANK); through the open door the thin man lies on a bamboo bed.` + TOP, ["bac-1945"]],
  /* 51 */ [`Outside the hut: two ${AMS} (not the faces of the sheets) whisper to each other with worried faces; one shakes his head slowly.` + NOBAC, []],
  /* 52 */ [`Inside the hut, lamp light: the man in the off-white shirt sits on a stool beside ${BED}, holding the hand of the thin man with the dark-grey goatee who lies with closed eyes, feverish.`, ["vo-nguyen-giap", "bac-1945"]],
  /* 53 */ [`Close-up: the thin man with the dark-grey goatee lies on the bed, eyes half open, speaking with quiet determination, one thin hand raised; the man in the off-white shirt leans close, listening hard.`, ["bac-1945", "vo-nguyen-giap"]],
  /* 54 */ [`Night: the small oil lamp beside the bed burns low; the man in the off-white shirt sits with his head bowed; rain falls outside the bamboo wall.`, ["vo-nguyen-giap"]],
  /* 55 */ [`Three figures stand side by side in a dark jungle, each in his own beam of light: the young American medic with the red-cross bag, the old Tay healer with his basket, the young Vietnamese nurse with his wooden box; mysterious mood.` + TOP, ["paul-hoagland", "cu-lang-tay", "y-ta-viet-cuong"]],
  /* 56 */ [`Inside the hut: the young American medic holds out two white pills and a cup of water; the thin man with the dark-grey goatee, propped up on the bed, takes them.`, ["paul-hoagland", "bac-1945"]],
  /* 57 */ [`Beside the hut: the old Tay healer burns a freshly dug root over a small fire, then crumbles the ash into a bowl of thin rice porridge.`, ["cu-lang-tay"]],
  /* 58 */ [`Inside the hut: the young Vietnamese nurse carefully gives an injection in the arm of the thin man with the dark-grey goatee who lies on the bed; an open wooden medical box beside them.`, ["y-ta-viet-cuong", "bac-1945"]],
  /* 59 */ [`Morning sunlight through the bamboo wall: the thin man with the dark-grey goatee sits up on the bed, still thin, smiling weakly, holding a bowl.`, ["bac-1945"]],
  /* 60 */ [`Still life on a bamboo table in warm light: a small brown medicine bottle, a bowl of rice porridge with a burnt root beside it, and a glass syringe.` + NOBODY, []],
  // ── Hồi 5
  /* 61 */ [`15 August 1945: a Japanese officer bows and hands over his sword with both hands; behind him Japanese soldiers lower their rifles, heads bowed.` + TOP + NOBAC, []],
  /* 62 */ [`Inside the wooden communal house of Tan Trao: rows of Vietnamese delegates sit on wooden benches; at the front the thin man with the dark-grey goatee speaks, calm and firm.`, ["bac-1945"]],
  /* 63 */ [`Under the huge banyan tree of Tan Trao: the man in the off-white shirt reads an order from a sheet of paper to rows of young Vietnamese Liberation Army fighters with rifles, ${VM}; a Vietnamese red flag with a yellow star on a bamboo pole. Only the man in the off-white shirt and the young fighters, no old man, no elders.` + TOP + NOBAC, ["vo-nguyen-giap"]],
  /* 64 */ [`A column of Vietnamese Liberation Army soldiers marches along a jungle road; walking among them, the tall American officer in a khaki side cap and two more ${AMS}.`, ["allison-thomas"]],
  /* 65 */ [`19 August 1945, Hanoi: a huge joyful crowd fills a wide street of old French buildings near the Opera House, many Vietnamese red flags with one yellow star waving.` + TOP + NOBAC, []],
  /* 66 */ [`Hanoi, an old narrow tube house in a shop street: the thin man with the dark-grey goatee climbs a steep narrow wooden staircase to the upper floor; by the street door a plain plaque on the wall (completely BLANK).`, ["bac-1945"]],
  /* 67 */ [`An upper room of the old Hanoi house: the thin man with the dark-grey goatee sits at a small wooden table by a window, typing on an old 1940s typewriter, a sheet of paper in it with wavy lines.`, ["bac-1945"]],
  /* 68 */ [`Close-up on the small wooden table: the old typewriter with its sheet of paper; beside it, propped against a cup, the signed black-and-white portrait photo of the American general.` + NOBODY.replace("no faces", "only the face in the photograph"), ["chennault"]],
  /* 69 */ [`${BADINH}; low angle from the front of the stage: the thin man with the dark-grey goatee in the pale khaki suit reads at the microphone, holding the paper, his voice carrying over the crowd; red flags against a blue sky.` + TOP, ["bac-badinh"]],
  /* 70 */ [`${BADINH}; in the foreground two ${AMS} (not the faces of the sheets) stand among the Vietnamese crowd, looking up at the stage and listening; the thin man in khaki is small at the microphone far behind.`, ["bac-badinh"]],
  /* 71 */ [`Very wide high view of ${BADINH}: the square packed with people to the edges, flags everywhere, the wooden stage small in the middle.` + TOP, []],
  /* 72 */ [`A Hanoi street on 2 September 1945: long BLANK cloth banners strung across the street between old buildings; people in their best clothes walk under them toward the square.`, []],
  /* 73 */ [`In the crowd at Ba Dinh: two ${AMS} (not the faces of the sheets) raise 1940s cameras to take photos; Vietnamese people around them smile. Background: only old two-storey French colonial villas with shutters, tall trees and red flags; NO mausoleum, NO grey monument with columns, NO modern buildings.`, []],
  /* 74 */ [`On the stage: the thin man with the dark-grey goatee in the pale khaki suit pauses at the microphone, leans forward a little and looks out at the crowd with a warm questioning face, one hand open.`, ["bac-badinh"]],
  /* 75 */ [`The huge crowd at Ba Dinh roars back: arms raised, conical hats and hats waved in the air, red flags with a yellow star high.` + TOP, []],
  /* 76 */ [`Close-up from below: the thin man with the dark-grey goatee in the pale khaki suit reads the last lines at the microphone, firm and proud; a big Vietnamese red flag with a yellow star waves behind him against the blue sky.`, ["bac-badinh"]],
  // ── Hồi 6
  /* 77 */ [`15 September 1945, a simple dining room in a Hanoi villa with tall green shutters: a dinner table with plain dishes; the thin man in the pale khaki suit, the man in the off-white shirt and the tall American officer sit together.` + TOP, ["bac-badinh", "vo-nguyen-giap", "allison-thomas"]],
  /* 78 */ [`At the dinner table: the tall American officer leans forward, a serious curious face, asking a direct question; across from him the thin man in the pale khaki suit listens.`, ["allison-thomas", "bac-badinh"]],
  /* 79 */ [`At the dinner table: the thin man in the pale khaki suit smiles warmly and holds out his hand across the table; the tall American officer, surprised, takes it.`, ["bac-badinh", "allison-thomas"]],
  /* 80 */ [`An office in Washington, 1945, a white dome visible through the window: a hand in a dark suit sleeve brings a red rubber stamp down on a document (BLANK).` + NOBODY.replace("no faces", "only the hand"), []],
  /* 81 */ [`An office in Hanoi, late 1945: the thin man in the pale khaki suit sits at a desk writing a letter by lamp light, a stack of sealed envelopes beside him.`, ["bac-badinh"]],
  /* 82 */ [`Close-up: two thin hands fold a letter (wavy lines only) and slide it into a plain envelope; a few envelopes ready on the desk.`, []],
  /* 83 */ [`A grand empty office desk in Washington: a pile of unopened plain envelopes gathers dust under a desk lamp that is switched off; a clock on the wall.` + TOP + NOBODY, []],
  /* 84 */ [`A split picture on a wooden table: on the left the signed portrait photo of the American general; on the right an empty sheet of paper with nothing on it.` + NOBODY.replace("no faces", "only the face in the photograph"), ["chennault"]],
  // ── Trả lời
  /* 85 */ [`The thin man with the dark-grey goatee in indigo stands at the edge of the jungle looking up at a white parachute caught in the tall trees, thoughtful.`, ["bac-1945"]],
  /* 86 */ [`Two Viet Minh guerrillas ${VM} help the limping American pilot in the leather jacket along a path; behind them another guerrilla in an indigo shirt on a hill watches a Japanese convoy far away and writes notes.`, ["rudolph-shaw"]],
  /* 87 */ [`On a hilltop at sunset: the thin man with the dark-grey goatee in indigo and the tall American officer stand side by side looking out over endless green mountains.`, ["bac-1945", "allison-thomas"]],
  /* 88 */ [`A split picture: on the left, ${AMS} climb into a 1940s transport plane on a dirt airfield, waving goodbye; on the right, the thin man in the pale khaki suit sits alone at a desk writing a letter by lamp light.`, ["bac-badinh"]],
  /* 89 */ [`An old black-and-white group photograph lying on a table: ${AMS} and Vietnamese guerrillas posing together in a jungle clearing, smiling; the edges of the photo yellowed and fading.` + NOBAC, []],
  // ── Kết
  /* 90 */ [`Symbolic wide view: a long winding road starts at the bottom at an old steamship by a river wharf and climbs through mountains and jungle to the top, where a Vietnamese red flag with a yellow star flies above a wooden stage at sunrise.` + TOP + NOBODY, []],
  /* 91 */ [`Hanoi, January 1946: the thin man in the pale khaki suit sits at a table answering foreign journalists in suits who hold notebooks and an old camera.`, ["bac-badinh"]],
  /* 92 */ [`Close-up: the thin man in the pale khaki suit speaks earnestly, one hand on his chest, eyes bright and warm.`, ["bac-badinh"]],
  /* 93 */ [`A 1946 evening literacy class in a Vietnamese village: farmers young and old sit on benches learning letters by an oil lamp, a teacher at a small blackboard (blank); outside, a family eats rice from full bowls.` + NOBAC, []],
  /* 94 */ [`Hanoi 1960s: the same thin man, now old, about 75, with white hair and a white goatee, in a plain khaki suit, works at a simple desk on the veranda of a small wooden stilt house beside a fish pond, green trees around.`, ["bac-badinh"]],
  /* 95 */ [`Dawn: the veranda of the small wooden stilt house by the fish pond; an empty rattan chair beside the simple desk, a closed book and a pair of glasses on it; mist over the water.` + TOP + NOBODY, []],
  /* 96 */ [`A beautiful old parchment map of Vietnam with many details, the S shape (wide north, very narrow middle, the Ca Mau tip in the south), two small groups of islands in the sea (Hoang Sa and Truong Sa), no Hainan island; a thick dark line cuts the country in two at the narrow middle along a river; a candle burns beside the map.` + NOBODY, []],
  /* 97 */ [`Still life on a plain wooden table in soft light: a pair of worn rubber-tyre sandals, a folded worn pale khaki suit, and a few handwritten pages (wavy lines only).` + NOBODY, []],
  /* 98 */ [`Close-up: old thin hands hold handwritten pages (wavy lines only) in warm light; a fountain pen lies beside them.` + NOBODY.replace("no faces", "only hands"), []],
  /* 99 */ [`Spring 1975: a huge joyful crowd of northern and southern Vietnamese people hug each other and wave Vietnamese red flags with a yellow star in a wide boulevard; soldiers in green pith helmets embrace civilians.` + TOP + NOBAC, []],
  /* 100 */ [`Today, a sunny morning: Vietnamese schoolchildren in white shirts and red scarves walk happily through the gate of a modern school; a Vietnamese red flag with a yellow star flies in the schoolyard.` + TOP + NOBAC, []],
  /* 101 */ [`Today, inside a Vietnamese family home: on the wall hangs a framed portrait drawing of the thin old man with the white goatee; a grandfather points to it while two children look up at it with proud shining eyes.`, ["bac-badinh"]],
  /* 102 */ [`Sunrise over Vietnam, very wide view: green rice terraces, mountains and the sea in the distance; on a hilltop a group of young Vietnamese people raise a big red flag with a yellow star together.` + TOP + NOBAC, []],
  /* 103 */ [`Sunset at Tan Trao: the huge old banyan tree, the small wooden communal house and a bamboo stilt hut in golden light, quiet and peaceful, mountains behind.` + TOP + NOBODY, []],
];

// ── read script lines in order (only the 103 narrated lines)
const lines = [];
for (const l of fs.readFileSync(DIR + "kich-ban.md", "utf8").split(/\r?\n/)) {
  const m = l.match(/^(\d+)\.\s+(.*)$/);
  if (m && Number(m[1]) <= S.length) lines.push(m[2]);
}
if (lines.length !== S.length) throw new Error(`kịch bản ${lines.length} câu, prompt ${S.length}`);
const tts = fs.readFileSync(DIR + "tts-ngat-nhip.txt", "utf8").trim().split(/\r?\n/);
if (tts.length !== S.length) throw new Error(`tts ${tts.length} dòng`);

const job = (id, [image, chars, extra = []]) => ({ id, refs: ["ref-style-2.jpg", ...chars.map(REF), ...extra], prompt: STYLE + (chars.length || extra.length ? CAST : "") + image + (chars.some((c) => REVERED.includes(c)) ? RESPECT : "") + END });
const jobs = [];
const scenes = lines.map((text, i) => {
  let title;
  const m = text.match(/`\[([^\]]+)\]`\s*/);
  if (m) { title = m[1].replace(/\s*\|\s*/g, "\\N"); text = text.replace(m[0], ""); }
  const narration = text.replace(/\*\([^)]*\)\*/g, "").replace(/\s*⚠.*$/u, "").trim();
  const [image, chars] = S[i];
  const s = { narration, image };
  if (title) s.title = title;
  if (chars.length) s.characters = chars;
  jobs.push(job("s" + String(i + 1).padStart(3, "0"), S[i]));
  return s;
});

// AI clips (2026-12-01, Omni 1.2 Flash 4 s, người dùng: "cứ làm hết clip AI"): prompt videos/v2/omni-prompts.json,
// clip gốc videos/v2/<id>-omni.mp4 (gắn mọi clip đang có), bản dùng videos/<id>.mp4. Tốc độ gốc (clipSpeed "original").
const OMNI = JSON.parse(fs.readFileSync(DIR + "videos/v2/omni-prompts.json", "utf8"));
fs.mkdirSync(DIR + "videos", { recursive: true });
const CLIPS = Object.keys(OMNI).filter((id) => fs.existsSync(DIR + `videos/v2/${id}-omni.mp4`));
for (const id of CLIPS) {
  scenes[Number(id.slice(1)) - 1].video = OMNI[id];
  fs.copyFileSync(DIR + `videos/v2/${id}-omni.mp4`, DIR + `videos/${id}.mp4`);
}

// 2026-12-01 người dùng: "xem lại các chữ… đang tràn": long 2-line titles wrapped to 3 lines at 120 → smaller font
for (const n of [1, 69]) scenes[n - 1].titleSize = 92;

// camera accents (src/camera.py)
const Z = (x, y, z, t = 0) => ({ t, x, y, z });
const PUNCH = (x, y, z, shake) => ({ path: [Z(0.5, 0.5, 1), Z(x, y, z, 0.45), Z(x, y, z * 1.03, 1)], ease: "out", ...(shake ? { shake: { at: shake, dur: 0.4, amp: 0.006 } } : {}) });
const WHIP = (dir) => ({ whip: { dir, dur: 0.3 }, path: [Z(0.5, 0.5, 1.07), Z(0.5, 0.5, 1, 1)] });
const BLACK = (s) => ({ black: s, path: [Z(0.5, 0.5, 1), Z(0.5, 0.5, 1.06, 1)] });
const SHAKE = { path: [Z(0.5, 0.5, 1.05), Z(0.5, 0.5, 1, 1)], shake: { at: 0.2, dur: 0.5, amp: 0.01 } };
const CAMERA = {
  5: SHAKE, 9: PUNCH(0.5, 0.55, 1.4), 13: WHIP("right"), 20: SHAKE, 31: PUNCH(0.5, 0.6, 1.45), 37: WHIP("left"),
  42: PUNCH(0.5, 0.4, 1.3), 61: WHIP("right"), 84: PUNCH(0.3, 0.5, 1.35), 95: BLACK(0.4),
};
for (const [n, c] of Object.entries(CAMERA)) if (!CLIPS.includes("s" + String(n).padStart(3, "0"))) scenes[n - 1].camera = c;

const SLUG = "1945-nguoi-my-o-tan-trao";
const project = {
  title: "1945 – Người Mỹ ở Tân Trào (tên tạm)",
  series: "Loạt Bác Hồ – Tập 5 (cuối)",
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
  voiceNote: "vibi.pro, giọng Tuấn Anh = ElevenLabs HG0MlJIknmaXREpTckfK, eleven_v3, stability 0.5, speed 1, lời từ tts-ngat-nhip.txt; s001, s069, s076 = giọng thật của Bác (music/NGUON.txt)",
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
