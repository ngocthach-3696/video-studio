// usage: node build-project.mjs  -> flow-jobs.json (one Flow job per scene: refs to attach + full prompt)
//        and project.json (narration + titles from kich-ban.md, image prompts below, camera accents).
// Series Võ Nguyên Giáp, tập 4 (cuối, mùa xuân 1975). Scene k = k-th numbered line of kich-ban.md (88 scenes).
// 2026-12-03: kịch bản còn là BẢN NHÁP, CHƯA CÓ GIỌNG (hết credit vibi). Script chạy được khi chưa có audio/ và
// chưa có tts-ngat-nhip.txt: flow-jobs.json đủ để gen ảnh; project.json viết sẵn nhưng chưa render được cho tới khi
// có audio/sNNN.mp3 (engine "tts": "manual" lấy thời lượng từ audio). Câu 88 (câu chào) tạm lấy phương án A.
// Style 2026-11-18: every image attaches ref-style-2.jpg + character sheets (uploaded as ref-<key>.jpg).
// Sheets: new (characters/make-jobs.mjs): giap-1975 (face from giap-1950.jpg, ep. 2), van-tien-dung, pham-van-phu,
// duong-van-minh, bac-1969 (only as a framed portrait on the wall; face from bac-1950.jpg).
// Reused as-is (characters/_nguon): giap-1950 (1954 flashbacks), vo-nguyen-giap (1944, young teacher), bac-1945 (1944).
// Bác mất 1969: in 1975 scenes he appears ONLY as a portrait (s054, s071, s079) or through objects (s072).
import fs from "node:fs";
import { fileURLToPath } from "node:url";
const DIR = fileURLToPath(new URL(".", import.meta.url));

const characters = {
  "giap-1975": { name: "Võ Nguyên Giáp 1975 (Tổng hành dinh D67)", look: "Vietnamese man of 63, the same face as in 1950, slightly fuller, wavy hair combed back with grey streaks at the temples, light olive-green general's uniform jacket with four pockets, small plain red collar tabs, no stars" },
  "giap-1950": { name: "Võ Nguyên Giáp 1954 (hồi tưởng; dùng lại tờ nhân vật tập 2)", look: "Vietnamese man about 43, wavy black hair parted to the side, plain olive-green army jacket with four pockets, binoculars" },
  "vo-nguyen-giap": { name: "Võ Nguyên Giáp 1944 (thầy giáo trẻ; tờ nhân vật tập 1)", look: "young Vietnamese man, wavy black hair, off-white jacket, dark brown trousers, conical hat on his back, cloth shoulder bag" },
  "bac-1945": { name: "Hồ Chí Minh 1944 (hồi tưởng; tờ nhân vật tập 1)", look: "thin Vietnamese man about 54, thin black goatee, plain brown peasant clothes" },
  "bac-1969": { name: "Hồ Chí Minh – chân dung treo tường", look: "very thin old Vietnamese man, white hair, white goatee, kind smile, plain khaki jacket; only as a framed portrait" },
  "van-tien-dung": { name: "Đại tướng Văn Tiến Dũng (Tư lệnh chiến dịch)", look: "Vietnamese man of 58, broad round face, thick dark hair combed straight back, thick eyebrows, green field uniform, green pith helmet" },
  "pham-van-phu": { name: "Tướng Phạm Văn Phú (quân đội Sài Gòn)", look: "thin South Vietnamese general about 46, narrow face, short black hair, US-style olive fatigues, dark green field cap" },
  "duong-van-minh": { name: "Dương Văn Minh", look: "tall heavy South Vietnamese man about 59, big round face, receding grey hair, light grey suit, white shirt, dark tie" },
};
const REVERED = ["giap-1975", "giap-1950", "vo-nguyen-giap", "bac-1945", "bac-1969", "van-tien-dung"];
const BAC_LIVE = ["bac-1945"];      // Bác physically in the scene (1944 flashback only)
const PORTRAIT = ["bac-1969"];      // Bác only as a framed picture

const STYLE = "Create a NEW image. Use the first attached cartoon image ONLY as the art-style reference: copy ONLY its drawing style, NEVER its content: do not copy any people, children, buildings, gates, trees or pink blossoms from it. Drawing style: a simple TV-cartoon look, big heads, simplified bodies, round white eyes with black dot pupils, bold simple eyebrows, simple line nose, simple mouth, very flat solid colours, thick uniform black outlines, no shading, no gradients, no texture, bright even light. Colours vivid and eye-catching like a bright TV cartoon (blue sky with white clouds for day scenes, fresh green trees and rice fields, red basalt earth, rich warm wood browns, olive green, cream walls, pink/orange accents, pure black), strong clean contrast, no pale or washed-out areas. Night and sad scenes stay flat too: flat navy sky, flat yellow lamp light, flat white moonlight. ";
const CAST = "The other attached images are APPROVED character sheets: draw those characters with EXACTLY the same face, hair and clothes as in their sheets (do not copy the sheet layout or the beige background). ";
const RESPECT = " Revered Vietnamese figures (General Vo Nguyen Giap, General Van Tien Dung, President Ho Chi Minh): draw their faces clearly and recognisably like their sheets, calm and dignified, mouth closed unless speaking, no sweat drops, no silly or comic faces.";
const END = " Characters large in the frame (about 60% of the frame height) unless the shot is a wide view; frame full edge to edge with period details, three depth layers. Every person has EXACTLY two arms and two hands. Historically accurate for Vietnam in 1975: no modern objects, no smartphones, no computers, no screens. No flags at all, EXCEPT the flag the prompt asks for: the Vietnamese red flag with one yellow five-pointed star, or the Liberation flag (two horizontal halves, red on top and light blue at the bottom, one yellow five-pointed star in the centre); never draw an American flag or a yellow flag with red stripes. No badges, no insignia, no rank stars, no numbers on tanks or trucks. No blood, no wounds, no gore, no dead bodies. NO pink or white blossoms anywhere: no cherry trees, no peach trees, no frangipani, no flowering trees, no falling petals. No text, no letters, no numbers, no captions, no watermark anywhere; any sign, board, paper, telegram, calendar, book page or map is BLANK or shows ONLY plain wavy grey lines, never letters, never fake words; clock faces have only tick marks, no numerals. Generate exactly 1 image, vertical 9:16.";
const TOP = " Keep the top quarter of the frame simple (sky, plain wall, mist or darkness), room for a big title.";
const NOBAC = " No old man with a grey or white goatee in this scene (President Ho Chi Minh is NOT here); the Vietnamese officers are middle-aged.";
const PORTRAIT_ONLY = " The old man with the white goatee appears ONLY inside the framed portrait on the wall (a flat picture in a wooden frame, not a living person); no living old man with a goatee in the room.";
const NOBODY = " Nobody in the scene: no people, no figures, no faces.";
const HANDS = " Only hands visible, no faces.";
// people & places (constants so every scene matches)
const G = "the general with grey-streaked wavy hair combed back (General Giap, light olive uniform)";
const VN = "Vietnamese People's Army soldiers of 1975: green uniforms, round green pith helmets or soft green floppy bush hats, rubber-tyre sandals, AK-47 rifles, green canvas packs";
const ARVN = "South Vietnamese (Saigon) army soldiers of 1975: US-style olive-green fatigues, US M1 steel helmets with net covers, M16 rifles";
const TANK = "dark green T-54 tanks with leafy branches tied on for camouflage";
const TRUCK = "Soviet ZIL army trucks with green canvas covers";
const SOUTH = " The columns move toward the RIGHT side of the frame (south).";
const D67 = "General Giap's small office in the D67 building in Hanoi, 1975: a plain cream-painted room, tall wooden windows with green shutters, a long dark wooden desk whose GLASS TOP covers a big military map of southern Vietnam (only coloured areas, rivers and lines, no letters), two black dial telephones, a green desk lamp, wooden chairs, a ceiling fan";
const BED = "a narrow iron camp bed with a folded green blanket against the wall";
const PB = "the Politburo meeting room in the D67 building in Hanoi: a long table covered with green cloth, rows of wooden chairs, cream walls, tall windows, teacups, a big wall map of Vietnam (no letters)";
const PALACE = "the Independence Palace in Saigon (a modernist 1966 building: a long white four-storey facade covered by a grid of thin vertical concrete columns like bamboo screens, a flat roof with a flagpole, a wide green lawn and a round fountain in front, a tall wrought-iron main gate)";
const ISLAND = "a small flat coral island of the Spratly (Truong Sa) archipelago: white sand beach, low green bushes and a few coconut palms, a couple of low concrete huts, turquoise and deep blue sea all around";
const MAPVN = "a flat cartoon map of Vietnam: the S-shaped country (wide north, very narrow centre, the south ending in the Ca Mau cape), neighbouring countries plain beige, the sea blue, the two small island groups Hoang Sa (Paracel) and Truong Sa (Spratly) drawn as clusters of tiny dots in the sea; NO Hainan island; no letters";
const HUT = "a 1954 bamboo command hut at night: leaf roof, a bamboo table with a hand-drawn map (no letters), an oil lamp";

// [image prompt, characters[]] in script order (88 scenes)
const S = [
  // ── Hook
  /* 1 */ [`Morning, ${D67}: ${G} sits at the desk writing a telegram by hand with a fountain pen, focused; on the wall behind him a round clock whose hands show half past nine; sunlight through the shutters.` + TOP, ["giap-1975"]],
  /* 2 */ [`Medium-wide view of the whole small office: ${D67}, ${BED}; ${G} sits alone at the desk in the middle, the room feels small and modest.`, ["giap-1975"]],
  /* 3 */ [`Insert close-up: a telegram form lying on the glass desk top (the map visible under the glass), a hand with a fountain pen has just written two big bold words at the top (drawn only as two thick wavy strokes, no letters).` + HANDS + TOP, []],
  /* 4 */ [`Close-up: ${G} writes fast, leaning forward, eyes bright and determined; flat red speed lines and small red arrows fly off the paper toward the map of the south on the wall behind him.`, ["giap-1975"]],
  /* 5 */ [`Extreme close-up: the bottom corner of the telegram on the glass desk; the pen tip has just finished a short handwritten signature: leave a clear EMPTY space where the signature goes (no letters); a small red pencil next to it.` + HANDS, []],
  /* 6 */ [`Flashback, night in 1954, a steep jungle slope above the Dien Bien Phu valley: Vietnamese soldiers in olive uniforms and leaf-covered helmets pull a big cannon back DOWN and away with long ropes; the man with wavy hair parted to the side (General Giap in 1954) watches with a hard, calm face.` + TOP, ["giap-1950"]],
  /* 7 */ [`${D67}: ${G} signs a paper taken from a red cardboard folder; behind him the wall map shows the blue sea with small island dots far off the coast circled in red.`, ["giap-1975"]],
  /* 8 */ [`Dawn over ${ISLAND}: on a tall bamboo flagpole the Liberation flag (red top half, light blue bottom half, yellow star) is rising; in the foreground the backs of a few ${VN} looking up at it.` + TOP, []],
  /* 9 */ [`Close-up, face filling half the frame: ${G}, thoughtful; above his head two small thought bubbles: on the left soldiers slowly pulling a heavy cannon with ropes, on the right a column of trucks racing on a road.` + TOP, ["giap-1975"]],
  /* 10 */ [`View through a half-open wooden door into ${D67}: the desk with the glass top and the map waiting in soft morning light, a chair pulled back, an inviting calm room.` + NOBODY, []],
  // ── Hồi 1 – Căn phòng ở Hà Nội
  /* 11 */ [`The D67 building inside the old Thang Long Imperial Citadel in Hanoi: a long low building painted pale yellow with green wooden shutters, tall khaya trees around it, in the background an old stone citadel gate tower with a tiled roof; beside the entrance a small COMPLETELY BLANK plaque on the wall.` + TOP + NOBODY, []],
  /* 12 */ [`A jungle command post in the south, 1975: the general with a broad round face and hair combed back (General Van Tien Dung) in a green pith helmet leans over a big map on a wooden table under a leaf roof, two officers beside him, a field telephone.`, ["van-tien-dung"]],
  /* 13 */ [`${MAPVN}: one glowing dot in the far north (Hanoi) with a tiny desk icon, one glowing dot near the southern end (Saigon), and a long red dotted line between them stretching across the whole country.` + NOBODY, []],
  /* 14 */ [`Insert close-up from above: the glass desk top, under the glass a big coloured military map of southern Vietnam (no letters); the window is reflected on the glass; two hands of an older man rest on the glass, a red pencil between the fingers.` + HANDS, []],
  /* 15 */ [`Cutaway cross-section: the low pale-yellow D67 building above ground, and deep below it (nine metres) a concrete bunker with a meeting room and a thick round-edged steel door painted green, stairs going down; earth layers drawn as flat bands.` + NOBODY, []],
  /* 16 */ [`Night, ${D67} lit by the green desk lamp: ${G} still working at the desk; a young aide in olive uniform sets up ${BED} in the corner and lays a pillow on it.`, ["giap-1975"]],
  // ── Hồi 2 – Kế hoạch hai năm
  /* 17 */ [`Winter, ${PB}: about ten middle-aged cadres in plain jackets and olive uniforms sit around the table, most seen from the side or back; ${G} stands at the wall map, speaking.` + TOP, ["giap-1975"]],
  /* 18 */ [`On the meeting room wall two big tear-off calendar blocks hang side by side, both COMPLETELY BLANK; a hand pins a thick plan document (wavy lines only) between them.` + HANDS + TOP, []],
  /* 19 */ [`Insert close-up: the last page of the plan document (wavy grey lines only) on the green table cloth; a red pencil draws a circle around ONE line at the bottom of the page.` + HANDS, []],
  /* 20 */ [`Visual metaphor: on the plan document lies a small brass key; next to it a heavy wooden door stands slightly ajar, a thin beam of bright light coming through the gap.` + NOBODY, []],
  /* 21 */ [`Wide view of Buon Ma Thuot town in the Central Highlands in 1975, seen from a hill: red basalt earth, green coffee plantations and rubber trees, a low town of tiled roofs and a water tower, wide blue sky.` + TOP + NOBODY, []],
  /* 22 */ [`A sandbag post at the edge of Buon Ma Thuot: a few ${ARVN} sit relaxed, one yawning, one drinking from a canteen; their binoculars and the barrel of a cannon all point the other way, toward distant mountains in the north.`, []],
  // ── Hồi 3 – Đánh lừa
  /* 23 */ [`Visual metaphor: a jungle clearing turned into a theatre stage, red curtains hung between two big trees; on the stage ${VN} drive trucks noisily, raising a lot of dust, acting big; at the side an officer directs with a raised hand, smiling.` + TOP, []],
  /* 24 */ [`A highland dirt road: a long noisy column of ${TRUCK} and ${VN} heading NORTH toward misty mountains, big dust clouds, cooking fires lit openly by the roadside.`, []],
  /* 25 */ [`Split frame: top half, a Vietnamese radio operator in a jungle hut speaks loudly into a microphone with a sly grin, a tall wire antenna; bottom half, a South Vietnamese radio listener in headphones in a bunker writes it down eagerly.`, []],
  /* 26 */ [`Night, flat navy sky: a long single file of ${VN} walks silently along a jungle trail heading south, covered with leaves, seen from the back; the leader at the front holds one finger to his lips.` + SOUTH, []],
  /* 27 */ [`A South Vietnamese army headquarters office in Pleiku: the thin general with a narrow face and a dark green field cap (General Pham Van Phu) taps a wall map (no letters) on its northern part with a stick, smug confident smile; a COMPLETELY BLANK white speech bubble above him.`, ["pham-van-phu"]],
  /* 28 */ [`Deep jungle before dawn: ${TANK} hidden under the trees; in front of them a row of tall tree trunks each with a deep saw cut halfway through; two tank crewmen in padded leather tank helmets put away a long two-man saw.`, []],
  /* 29 */ [`Dawn: a ${TANK.replace("tanks", "tank")} pushes over a half-sawn tree with a crash and bursts out of the jungle toward the town in front of it; ${VN} run behind it, all seen from the back, the town's roofs ahead.` + TOP, []],
  /* 30 */ [`Night, a bedroom in a South Vietnamese villa: the thin general with a narrow face (General Pham Van Phu), in a white undershirt, sits up in bed with a telephone receiver at his ear, eyes wide in shock, a sweat drop; a round clock on the wall shows four o'clock.`, ["pham-van-phu"]],
  /* 31 */ [`A captured South Vietnamese command compound with sandbags, barbed wire and a radio mast: ${VN} run through the opened gate, seen from the back; abandoned US steel helmets and a dropped field telephone on the ground; no flag.`, []],
  // ── Hồi 4 – Thời cơ
  /* 32 */ [`Visual metaphor: a flat map of the Central Highlands drawn like a stone tile floor (green and red-brown, no letters); from one small town dot a big crack spreads in all directions across the tiles.` + NOBODY, []],
  /* 33 */ [`A mountain road winding down toward the coastal plain, jammed with South Vietnamese army trucks, jeeps and M113 armoured carriers all driving downhill in disorder, some vehicles abandoned at the roadside, dust everywhere (no people hurt).`, []],
  /* 34 */ [`Insert, top view: the glass desk top in D67, red grease-pencil arrows drawn on the glass over the map, many thick arrows pushing south and toward the coast; a hand adds one more arrow; a tear-off desk calendar (blank) beside it.` + HANDS, []],
  /* 35 */ [`${PB}: ${G} stands with one hand flat on the table, leaning forward, making a firm proposal; the cadres around the table look up at him, some nodding.`, ["giap-1975"]],
  /* 36 */ [`${PB}: on the wall a big tear-off calendar with a COMPLETELY BLANK page, a flat grey raincloud drawn in pencil on it; outside the tall window dark rainclouds gather in the distance; ${G} and two cadres look at the calendar.` + TOP, ["giap-1975"]],
  /* 37 */ [`Callback: the same plan document on the green table cloth; the red circled line at the bottom now has a big red check mark; the small brass key turns in the heavy wooden door, which swings wide open, bright light flooding in.` + NOBODY, []],
  /* 38 */ [`Split frame: top half, the Hue Citadel flag tower (a three-tier brick terrace with a tall flagpole) with the Liberation flag (red top, light blue bottom, yellow star) flying, the Perfume River in front; bottom half, the port of Da Nang on the Han River with ships, ${VN} seen from the back walking into the city.` + TOP, []],
  /* 39 */ [`Visual metaphor: in the foreground a big wooden hourglass with sand running fast; behind it a southern landscape of rice fields and a road where ${TRUCK} race, and on the horizon heavy dark monsoon clouds rolling in.`, []],
  /* 40 */ [`Split frame, two halves: left, a French fortress of 1954 in a valley growing bigger, parachutes of supplies falling on it, a big red arrow pointing UP; right, a Saigon army outpost of 1975 crumbling, sandbags falling apart, a big red arrow pointing DOWN.` + NOBODY, []],
  /* 41 */ [`Outside a southern town: ${ARVN} hurriedly fill sandbags and pile them into a new defence wall, looking over their shoulders; an hourglass stands on an ammunition crate in front.`, []],
  // ── Hồi 5 – Những hòn đảo
  /* 42 */ [`${D67}: several officers crowd around the glass desk, all pointing at Saigon on the map; ${G} stands apart at the wall map, turned toward the blue sea, looking at small island dots far off the coast.`, ["giap-1975"]],
  /* 43 */ [`Evening, ${D67}: ${G} signs a document inside a red cardboard folder, serious; on the wall the round clock shows half past five, warm orange light through the shutters.`, ["giap-1975"]],
  /* 44 */ [`Insert: on the glass desk an order paper (wavy lines only) lies next to a sea chart of the Spratly islands (small atolls and reefs drawn as rings, no letters), a red pencil circle around the island group.` + HANDS, []],
  /* 45 */ [`A flat cartoon map of the East Sea (blue sea, small island dots, the coast of Vietnam on the left, no letters); from the far edge of the map grey shadowy warships with no flags creep toward the islands.` + NOBODY, []],
  /* 46 */ [`Dawn: small motorboats reach ${ISLAND}; ${VN} wade ashore through the shallow water toward the beach, all seen from the back; on the island in front of them a soldier raises the Liberation flag (red top, light blue bottom, yellow star) on a pole.` + TOP, []],
  /* 47 */ [`A flat cartoon sea chart of the Spratly archipelago (blue sea, five small islands drawn as green-and-white dots, reefs as rings, no letters): small Liberation flags (red top, light blue bottom, yellow star) pop up on the islands one after another.` + NOBODY, []],
  /* 48 */ [`Morning on the largest Spratly island (Truong Sa Lon): a flat island with coconut palms and a few low buildings; ${VN} stand in a line, seen from the back, saluting the Liberation flag (red top, light blue bottom, yellow star) on a tall pole; calm blue sea.` + TOP, []],
  // ── Hồi 6 – Thần tốc
  /* 49 */ [`Morning, ${D67}, seen from a different angle (from beside the window): ${G} drafts a telegram himself at the desk, pen moving fast; a young cipher officer in olive uniform waits by the door.` + TOP, ["giap-1975"]],
  /* 50 */ [`Close-up: ${G} reads his draft aloud to the cipher officer, holding the telegram in one hand and raising the index finger of the other, eyes burning with energy, mouth open speaking.`, ["giap-1975"]],
  /* 51 */ [`Insert: the telegram (wavy lines only) with a short second paragraph underlined twice in red; the cipher officer's two hands take it carefully from the glass desk.` + HANDS, []],
  /* 52 */ [`Wide high view: an endless column of ${TRUCK} and ${TANK} full of ${VN} on the coastal National Road 1 near Da Nang, sand dunes and blue sea on one side, green mountains on the other, dust rising.` + SOUTH + TOP, []],
  /* 53 */ [`A flat cartoon map of the southern half of Vietnam's coast (no letters): a red line runs along the coast road from Da Nang in the north down to a red pin near Saigon, tiny truck icons along the line moving down.` + NOBODY, []],
  /* 54 */ [`${D67}: on the wall above the desk hangs a framed portrait of President Ho Chi Minh (the old man with white hair and white goatee from his sheet, kind smile); below it on the glass desk lies a telegram (wavy lines only) circled in red pencil.` + NOBODY.replace("no people, no figures, no faces", "no living people") + TOP, ["bac-1969"]],
  // ── Hồi 7 – Ngày 30 tháng 4, nhìn từ D67
  /* 55 */ [`Dusk on the outskirts of Saigon: Vietnamese artillery fires from behind a rubber plantation, flat yellow flashes and white smoke; the gunners seen from the back; far ahead the low skyline of the city under an orange sky.`, []],
  /* 56 */ [`Dawn, wide high view: several columns of ${TANK} and ${TRUCK} with ${VN} riding on them converge on the Saigon skyline from different directions along wide roads, seen from behind.` + TOP, []],
  /* 57 */ [`${D67}: ${G} bends over the glass desk map, a black telephone receiver at his ear, the other hand moving a red pencil; a stack of telegrams beside him.`, ["giap-1975"]],
  /* 58 */ [`A radio studio in Saigon, 30 April 1975: the tall heavy man with a big round face and receding grey hair (Duong Van Minh) in a light grey suit reads a paper (wavy lines only) into an old metal radio microphone, tired serious face.`, ["duong-van-minh"]],
  /* 59 */ [`Close-up: ${G} writes an order fast, firm frown, pressing the pen hard, his other hand flat on the desk.`, ["giap-1975"]],
  /* 60 */ [`${D67}: a middle-aged cipher officer in olive uniform with glasses bursts through the door holding up a telegram, beaming; ${G} turns from the desk toward him. In a round inset bubble in the upper corner: the roof of ${PALACE} with the Liberation flag (red top, light blue bottom, yellow star) flying on it.`, ["giap-1975"]],
  /* 61 */ [`A long corridor of the D67 building (one-point perspective, cream walls, tall windows): officers in olive uniforms and cadres in white shirts pour out of their rooms, laughing, hugging, some wiping tears; ${G} among them smiling with moist eyes.`, ["giap-1975"]],
  /* 62 */ [`A young security officer in olive uniform raises a 1970s Soviet film camera and takes a photo (a flat white flash) of a group of officers and cadres standing around a big wall map of Saigon (no letters); ${G} in the middle of the group.`, ["giap-1975"]],
  /* 63 */ [`The tall heavy man with a big round face (Duong Van Minh) stands at a microphone in a palace room; behind him a big ornate empty chair with a COMPLETELY BLANK small plaque on its back, the chair pushed away from him.`, ["duong-van-minh"]],
  /* 64 */ [`${D67}: ${G} smiles warmly while writing a telegram; through the open door behind him, cadres laughing together in the corridor.`, ["giap-1975"]],
  /* 65 */ [`Evening, ${D67} with the lamp on: ${G} laughs heartily, writing a short telegram, the window behind him showing a pink-orange evening sky.`, ["giap-1975"]],
  /* 66 */ [`Split frame: top half, ${D67} at night, ${G} writing a telegram gently, a soft smile; bottom half, a jungle command post in the south, the general with a broad round face and hair combed back (General Van Tien Dung) holds that telegram, tired red eyes, smiling.`, ["giap-1975", "van-tien-dung"]],
  /* 67 */ [`Flashback, ${HUT}: the man with wavy hair parted to the side (General Giap in 1954) sits awake over the map, a bundle of green mugwort leaves tied to his forehead with a white cloth strip, tired but calm eyes.`, ["giap-1950"]],
  // ── Hồi 8 – Giá như còn Bác
  /* 68 */ [`Late afternoon, Hoang Dieu street in Hanoi: a quiet street lined with tall khaya trees, a long old yellow citadel wall, the orange sun setting behind the trees, long flat shadows; at the corner a COMPLETELY BLANK street name sign on a post.` + NOBODY, []],
  /* 69 */ [`${D67} in orange evening light: ${G} sits alone at the desk, seen partly from behind, the other chairs empty, the room quiet.`, ["giap-1975"]],
  /* 70 */ [`Close-up, face filling half the frame: ${G}, a gentle smile and eyes glistening, one single tear on his cheek, joy and emotion together (dignified).`, ["giap-1975"]],
  /* 71 */ [`Over-the-shoulder view from behind ${G}: he looks up at the framed portrait of President Ho Chi Minh on the cream wall (the old man with white hair and white goatee from his sheet, kind smile); evening light.` + TOP, ["giap-1975", "bac-1969"]],
  /* 72 */ [`Absence as objects: inside a simple wooden stilt house, an empty rattan chair at a plain wooden desk, a folded old khaki jacket on the chair, a pair of rubber-tyre sandals under it, a cup of tea; soft morning light through the open shutters.` + NOBODY, []],
  /* 73 */ [`Flashback, December 1944, a forest in Cao Bang: the thin man with a black goatee in brown peasant clothes hands a folded paper to the young man with wavy hair in an off-white jacket; both serious and warm; green jungle and limestone behind.`, ["bac-1945", "vo-nguyen-giap"]],
  /* 74 */ [`Night in Hanoi: a black 1970s Soviet Volga car drives slowly down a street of old houses hung with red flags with one yellow star; people in the street cheering; flat fireworks in the navy sky; through the car window ${G} looks out, smiling.`, ["giap-1975"]],
  // ── Kết
  /* 75 */ [`Callback of the opening question: close-up of ${G} in evening light, thoughtful; the same two thought bubbles above his head (soldiers slowly pulling a cannon with ropes, trucks racing on a road).` + TOP, ["giap-1975"]],
  /* 76 */ [`Flashback 1954, the Dien Bien Phu valley: Vietnamese soldiers in olive uniforms patiently dig zigzag trenches closer and closer to a French fortress whose stacks of supplies grow; the man with wavy hair parted to the side watches from a hill, patient.`, ["giap-1950"]],
  /* 77 */ [`Visual metaphor: a long sandbag wall of a Saigon army defence line leaking sand from more and more holes, an hourglass standing on top of it, the sand almost gone.` + NOBODY, []],
  /* 78 */ [`Split frame: top half, dark monsoon clouds rolling over a green southern plain; bottom half, small islands in the blue sea with grey shadowy ships with no flags on the horizon.` + NOBODY, []],
  /* 79 */ [`${D67}: ${G} sits calmly at the desk, one hand flat on the glass map; above him on the wall the framed portrait of President Ho Chi Minh (the old man with white hair and white goatee from his sheet).`, ["giap-1975", "bac-1969"]],
  /* 80 */ [`Split frame, two halves: left, at night in 1954, soldiers slowly pulling a cannon away with ropes on a jungle slope; right, in bright day 1975, a column of tanks and trucks racing on a road.` + NOBODY.replace("no people, no figures, no faces", "the soldiers small and seen from the back, no faces"), []],
  /* 81 */ [`Visual metaphor: a hand grips the lever of a big old railway switch beside the tracks; ahead the track splits into a slow winding path through hills and a fast straight path to the horizon.` + HANDS, []],
  /* 82 */ [`Split frame: top half, December 1944 in the Cao Bang forest, a small group of Vietnamese guerrillas in indigo and brown peasant clothes with old flintlock guns lined up in front of a red flag with one yellow star; bottom half, 1975, five long columns of ${TANK} and ${TRUCK} converging on a big city.` + NOBODY.replace("no people, no figures, no faces", "all people small, no close-up faces"), []],
  /* 83 */ [`Present day: an open history textbook on a school desk; on one page a small drawing of the general with grey-streaked hair (no letters, the text drawn as wavy lines); two Vietnamese schoolchildren in white shirts and red scarves read it, curious.`, ["giap-1975"]],
  /* 84 */ [`Present day, 2013, a quiet memorial room: a white cloth on a table, a folded olive general's peaked cap, a vase of yellow chrysanthemums, incense smoke rising; on the wall a framed portrait of the very old general (white hair, the face from his sheet, kind smile).` + NOBODY.replace("no people, no figures, no faces", "no living people") + TOP, ["giap-1975"]],
  /* 85 */ [`Vung Chua, Quang Binh: a green hillside above the sea, a simple low granite grave with a plain stone stele (no text) among green pine trees and grass; offshore the small rocky Yen island; blue sky.` + TOP + NOBODY, []],
  /* 86 */ [`Wide view from the hillside behind the grave out over the vast blue East Sea at sunrise, the horizon wide open, tiny islands faintly far away, sea birds.` + NOBODY, []],
  /* 87 */ [`Comic-style summary sheet: four panels stacked vertically, each a small flat picture: (1) a carved potato seal stamping a red mark on a paper; (2) an old thin hand raised with four fingers; (3) a bundle of green mugwort leaves tied with a white cloth strip; (4) a telegram with a short signature space at the bottom (no letters).` + NOBODY.replace("no people, no figures, no faces", "only the one hand in panel 2, no faces"), []],
  /* 88 */ [`Dawn, ${D67}, empty and peaceful: on the glass desk lie a telegram, a red pencil and a pair of reading glasses; soft first light through the green shutters; on the wall the round clock.` + NOBODY, []],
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
} else console.warn("(chưa có tts-ngat-nhip.txt: bỏ qua kiểm tra)");
const audioOk = S.every((_, i) => fs.existsSync(DIR + `audio/s${String(i + 1).padStart(3, "0")}.mp3`));
if (!audioOk) console.warn("(chưa có đủ audio/sNNN.mp3: project.json chưa render được, flow-jobs.json dùng được)");

const extra = (chars) => {
  if (chars.some((c) => BAC_LIVE.includes(c))) return "";
  if (chars.some((c) => PORTRAIT.includes(c))) return PORTRAIT_ONLY;
  return NOBAC;
};
const job = (id, [image, chars]) => ({ id, refs: ["ref-style-2.jpg", ...chars.map((k) => `ref-${k}.jpg`)], prompt: STYLE + (chars.length ? CAST : "") + image + (chars.some((c) => REVERED.includes(c)) ? RESPECT : "") + extra(chars) + END });
const jobs = [];
const scenes = lines.map((text, i) => {
  let title;
  const m = text.match(/`\[([^\]]+)\]`\s*/);
  if (m) { title = m[1].replace(/\s*\|\s*/g, "\\N"); text = text.replace(m[0], ""); }
  let narration = text.replace(/\s*⚠.*$/, "").replace(/\*\([^)]*\)\*/g, "").trim();
  if (/^A\.\s*"/.test(narration)) narration = narration.match(/^A\.\s*"([^"]+)"/)[1]; // câu chào: tạm phương án A
  const [image, chars] = S[i];
  const s = { narration, image };
  if (title) s.title = title;
  if (chars.length) s.characters = chars;
  jobs.push(job("s" + String(i + 1).padStart(3, "0"), S[i]));
  return s;
});
for (const n of [1, 9, 54, 71]) scenes[n - 1].titleSize = 92;

// camera accents (src/camera.py): 3 punch, 3 whip, 1 shake, 2 black, 1 slow punch on the portrait
const Z = (x, y, z, t = 0) => ({ t, x, y, z });
const PUNCH = (x, y, z, shake) => ({ path: [Z(0.5, 0.5, 1), Z(x, y, z, 0.45), Z(x, y, z * 1.03, 1)], ease: "out", ...(shake ? { shake: { at: shake, dur: 0.4, amp: 0.006 } } : {}) });
const WHIP = (dir) => ({ whip: { dir, dur: 0.3 }, path: [Z(0.5, 0.5, 1.07), Z(0.5, 0.5, 1, 1)] });
const BLACK = (s) => ({ black: s, path: [Z(0.5, 0.5, 1), Z(0.5, 0.5, 1.06, 1)] });
const SHAKE = { path: [Z(0.5, 0.5, 1.05), Z(0.5, 0.5, 1, 1)], shake: { at: 0.2, dur: 0.5, amp: 0.01 } };
const CAMERA = {
  3: PUNCH(0.5, 0.35, 1.35), 5: PUNCH(0.6, 0.6, 1.4), 11: WHIP("right"), 29: SHAKE, 42: WHIP("left"),
  55: WHIP("right"), 60: BLACK(0.4), 71: { path: [Z(0.5, 0.55, 1), Z(0.55, 0.35, 1.25, 1)], ease: "inout" }, 84: BLACK(0.5),
};
// AI clips Omni 1.2 Flash 4 s (2026-12-08/09/11, videos/v2/mk.mjs → omni-prompts.json). Clip gốc videos/v2/<id>-omni.mp4,
// bản dùng videos/<id>.mp4. Tốc độ gốc. Cảnh có clip bỏ camera nhấn.
const CLIP_SRC = Object.fromEntries("s001 s004 s006 s008 s009 s022 s026 s029 s030 s039 s046".split(" ").map((id) => [id, "omni"]));
fs.mkdirSync(DIR + "videos", { recursive: true });
const CLIPS = [];
for (const [id, m] of Object.entries(CLIP_SRC)) if (fs.existsSync(DIR + `videos/v2/${id}-${m}.mp4`)) {
  fs.copyFileSync(DIR + `videos/v2/${id}-${m}.mp4`, DIR + `videos/${id}.mp4`); CLIPS.push(id);
}
for (const id of CLIPS) scenes[Number(id.slice(1)) - 1].video = CLIP_SRC[id];
for (const [n, c] of Object.entries(CAMERA)) if (!CLIPS.includes("s" + String(n).padStart(3, "0"))) scenes[n - 1].camera = c;

const SLUG = "1975-dai-thang-mua-xuan";
const project = {
  title: "1975 – Đại thắng mùa Xuân",
  series: "Series Võ Nguyên Giáp – Tập 4 (cuối)",
  draft: "kịch bản chốt 2026-12-04, giọng 2026-12-15",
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
// BLANK cần chèn chữ sau khi có ảnh: s005 chỗ ký (chữ ký tay "Văn"), s011 biển nhỏ cạnh cửa ("D67"),
// s018 hai lốc lịch ("1975", "1976"), s027 bong bóng lời ("Họ sẽ đánh Pleiku!"), s036 tờ lịch ("THÁNG 5"),
// s063 biển nhỏ sau lưng ghế ("TỔNG THỐNG"), s068 biển tên đường ("ĐƯỜNG HOÀNG DIỆU"), s087 ô 4 chỗ ký ("Văn").
// Để trống có chủ đích: điện báo (s003 – chữ lớn THẦN TỐC đã có, s049–s051, s054, s057–s066, s088), kế hoạch (s019, s037),
// bản đồ, lịch để bàn s034, sách giáo khoa s083, bia mộ s085 (không chữ).
