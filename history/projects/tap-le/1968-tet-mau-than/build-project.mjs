// usage: node build-project.mjs  -> flow-jobs.json (mỗi ảnh một job) + project.json. Tập lẻ "Tết Mậu Thân 1968".
// Cảnh k = dòng k của kich-ban.md (92 cảnh). EXTRA = ảnh thứ hai cho câu dài (scene.shots). HF = cảnh HyperFrames, không gen ảnh.
import fs from "node:fs";
import { fileURLToPath } from "node:url";
const DIR = fileURLToPath(new URL(".", import.meta.url));

const characters = {
  "nam-lai": { name: "Năm Lai (Trần Văn Lai, vỏ bọc Mai Hồng Quế)", look: "Vietnamese man about 47, black hair combed back, light-beige suit, dark-red tie" },
  "ba-thiep": { name: "Bà Thiệp, vợ ông Năm Lai", look: "Vietnamese woman about 32, low bun, light-violet ao ba ba" },
  "ngo-toai": { name: "Ngô Toại, chủ quán Phở Bình", look: "Vietnamese man about 60, short grey hair, white shirt, white apron" },
  "lap": { name: "Cậu Lập, con chủ quán, 1968", look: "small slim young Vietnamese student, light-blue shirt, dark-blue shorts" },
  "lap-gia": { name: "Ông Lập ngày nay", look: "Vietnamese man about 70, silver-white hair, light-blue shirt" },
  "vinh": { name: "Vinh, Đội 11", look: "young slim Vietnamese commando, white shirt, blue-and-white checked scarf" },
  "ba-den": { name: "Ba Đen, chỉ huy Đội 11", look: "sturdy Vietnamese man about 40, dark-grey shirt, checked scarf" },
  "westmoreland": { name: "Tướng Westmoreland", look: "tall American general, short grey hair, thick dark eyebrows, olive dress uniform" },
  "johnson": { name: "Tổng thống Johnson", look: "tall heavy American man, grey hair combed back, dark-blue suit" },
  "cronkite": { name: "Walter Cronkite", look: "American man about 51, grey-brown hair, grey moustache, dark-grey suit" },
};

const STYLE = "Create a NEW image. Use the first attached cartoon image ONLY as the art-style reference: copy ONLY its drawing style, NEVER its content: do not copy any people, children, buildings, gates, trees or pink blossoms from it. Drawing style: a simple TV-cartoon look, big heads, simplified bodies, round white eyes with black dot pupils, bold simple eyebrows, simple line nose, simple mouth, very flat solid colours, thick uniform black outlines, no shading, no gradients, no texture, bright even light. Colours vivid and eye-catching like a bright TV cartoon (blue sky with white clouds and blue sea for day scenes, fresh green trees and vegetables, cream and pastel Saigon shop-houses, red tile roofs, fresh green trees, warm wood, olive, cream, orange accents), strong clean contrast, no pale or washed-out areas. Night, cellar and sad scenes stay flat too: flat navy sky, flat dark walls, flat yellow lamp light. ";
const CAST = "The other attached images are APPROVED character sheets: draw those characters with EXACTLY the same face, hair and clothes as in their sheets (do not copy the sheet layout or the beige background). ";
const END = " Characters large in the frame (about 60% of the frame height) unless the shot is a wide view; frame full edge to edge with period details, three depth layers. Every person has EXACTLY two arms and two hands. Historically accurate for 1967-1968: no modern objects, no smartphones, no flat screens. No flags at all. No badges, no insignia, no rank stars, no unit patches, no numbers or markings on uniforms, vehicles or ships. No blood, no wounds, no gore, no dead bodies, no skeletons, no weapons pointed at anyone. NO pink or white blossoms anywhere: no cherry trees, no peach trees, no flowering trees, no falling petals. No old man with a grey goatee. No text, no letters, no numbers, no captions, no watermark anywhere; any sign, board, paper, book, magazine or map is BLANK or shows ONLY plain lines, never letters, never fake words. Generate exactly 1 image, vertical 9:16.";
const TOP = " Keep the top quarter of the frame simple (sky, wall top, roof or darkness), room for a big title.";
const NOBODY = " Nobody in the scene: no people, no figures, no faces.";
const HANDS = " Only hands visible, no faces.";
const TODAY = END.replace("Historically accurate for 1967-1968: no modern objects, no smartphones, no flat screens.", "Set in Ho Chi Minh City today, simple and warm, no smartphones, no screens.");
const NOTV = END.replace("no flat screens", "only bulky 1960s wooden television sets with a rounded screen");
// địa điểm và nhóm người (hằng số để mọi cảnh khớp nhau)
const SHOP = "a small old Saigon shop-house of the 1960s: ground-floor pho restaurant open to the street, cream walls, green wooden folding shutters, an upstairs balcony with a green iron railing, one wide COMPLETELY BLANK cream signboard with a red border above the door";
const DOWN = "the ground floor of a small 1960s Saigon pho shop: cream walls, checkered floor tiles, small wooden tables and stools, a big steaming pot of broth, bowls of noodles, lime and herbs";
const UP = "the plain upstairs room of a 1960s Saigon shop-house: cream walls, wooden floor, green wooden shutters closed, one yellow lamp";
const BALC = "the upstairs balcony of a 1960s Saigon shop-house with a green iron railing";
const GI = "American soldiers of 1968 in plain olive-green fatigues, bareheaded, light-skinned and dark-skinned";
const MP = "American military guards of 1968: olive-green fatigues, plain white helmets with nothing written on them, rifles";
const ARVN = "Saigon-side soldiers of 1968: plain olive-green uniforms, plain olive steel helmets, rifles held low";
const BD = "Vietnamese city commandos of 1968 dressed as ordinary Saigon civilians: plain white, blue or brown shirts, dark trousers, rubber sandals, blue-and-white checked scarves, NO uniforms, NO helmets";
const LIB = "Vietnamese Liberation fighters of 1968: plain dark-green clothes, soft floppy green hats, checked scarves, rubber sandals, rifles";
const PAL = "the Independence Palace of Saigon as it stood in 1968: a wide white modernist palace of four floors with a facade of slim vertical white stone screens like bamboo stems, a big green lawn, a tall iron fence and iron gate";
const EMB = "a big modern white SIX-STOREY flat-roofed concrete office block of the 1960s, its whole front covered by a white concrete lattice grid (NO villa, NO red tiles, NO pitched roof), inside a compound with a high plain white wall";
const CELLAR = "a narrow secret cellar under a Saigon house: raw brick and earth walls, low ceiling, a small oil lamp";
const HUE = "the old imperial citadel of Hue: thick mossy dark brick ramparts, a tiered yellow-tiled wooden palace gate";
const HOUSE68 = "a cosy American living room of 1968: patterned wallpaper, sofa, floor lamp, a bulky wooden television set with a rounded screen";
const NIGHT = " Night, flat navy sky.";

const S = [
  // ── Hook
  /* 1 */ [`Sunny busy Saigon street of 1968 seen from the front: ${SHOP}; customers sitting at the tables, steam rising from the big pot, cyclo and Vespa scooters passing.` + TOP, []],
  /* 2 */ [`Inside ${DOWN}: three ${GI} sit side by side facing the viewer, cheerfully slurping big steaming bowls of pho with chopsticks; the owner in the background carries another bowl.`, ["ngo-toai"]],
  /* 3 */ [`Inside ${UP}: four ${BD} crouch around a low table under the lamp, looking down at a simple hand-drawn plan of plain lines of a big square building with a wall; one man points at it with a pencil, serious faces; seen from slightly above.`, ["ba-den"]],
  /* 4 */ [`View from high above into ${UP}, floor completely covered by many ${BD} lying side by side in rows like sardines, awake, silent, eyes open, waiting.` + TOP, []],
  /* 5 */ [`Close low-angle view of the front of the shop: one wide COMPLETELY BLANK cream signboard with a red border fills the middle of the picture, seen straight from the front, perfectly flat and level; steam rising from below, blue sky, green shutters above.` + NOBODY + TOP, []],
  /* 6 */ [`Close view of ${BALC} at dusk: a wet light-blue shirt and wet dark-blue shorts hang over the railing dripping big water drops; the empty street far below.` + NOBODY, []],
  /* 7 */ [`Wide night view over the roofs of Saigon in 1968: two bright red signal flares rise into a flat navy sky above dark tiled roofs, long paper strings of red firecrackers and lanterns hang on the houses.` + NOBODY + TOP, []],
  /* 8 */ [`Night street in the centre of Saigon: a line of ${BD} run away from the viewer, ALL seen from the back, toward a big white lit palace gate far ahead; long shadows on the road.`, []],
  /* 9 */ [`A big wooden chess board on a dark table, close view: ONE single small light-brown wooden pawn stands alone in front of a very tall black king piece, and the tall king is tilting and about to fall over, surprised silence; dark plain wall behind.` + NOBODY + TOP, []],
  /* 10 */ [`Inviting view from the street through the open door of ${SHOP}: warm yellow light inside, steam, an empty stool pulled out in front, the kind owner stands at the door and gestures with one open hand to come in.`, ["ngo-toai"]],
  // ── Hồi 1
  /* 11 */ [`Very wide view of a huge American military base in South Vietnam in 1967: endless straight rows of olive tents and parked helicopters, long columns of ${GI} walking down the ramps of big transport planes, red earth, blue sky.` + TOP, []],
  /* 12 */ [`Wide view of green rice fields and hills with round bomb craters full of water, tall columns of dark smoke far away, two high-flying grey bombers small in the sky; a farmer in a conical hat stands seen from the back with a buffalo, looking at the smoke.`, []],
  /* 13 */ [`In Washington in late 1967, medium-close view: the tall American general, bareheaded with short grey hair and thick dark eyebrows, walks down the steps of an airplane with a confident smile, waving one hand; reporters with old flash cameras below; a white dome building far behind.`, ["westmoreland"]],
  /* 14 */ [`The American general stands behind a wooden lectern with old microphones, one hand pointing forward to a small bright light at the end of a painted tunnel in a big picture behind him; reporters' heads in the foreground seen from the back.` + TOP, ["westmoreland"]],
  /* 15 */ [`The American general stands with crossed arms, sure of himself, in a plain office with a green chalkboard with nothing on it and NO map; on the table before him one tiny toy soldier faces a long row of big toy tanks; two officers nod.`, ["westmoreland"]],
  /* 16 */ [`Medium-close view: a shiny pale-green 1960s car stands in front of an elegant Saigon villa; the rich contractor in his light-beige suit stands large in the foreground beside the open car door, smiling and adjusting his dark-red tie; two passers-by behind turn their heads; tamarind trees, sun.`, ["nam-lai"]],
  // ── Hồi 2
  /* 17 */ [`The rich contractor stands proudly in his interior decoration shop in Saigon, rolls of coloured curtain cloth, lamps and carved chairs around him; above him one wide COMPLETELY BLANK dark-green signboard with a gold border, seen straight from the front, perfectly flat and level.` + TOP, ["nam-lai"]],
  /* 18 */ [`The rich contractor walks casually through the open iron gate of ${PAL}, waving one hand; two guards in plain uniforms salute him politely.`, ["nam-lai"]],
  /* 19 */ [`Inside a grand palace hall with tall windows and long red curtains, the contractor stands high on a wooden ladder hanging a curtain; on top of the curtain box beside him lie a hammer and a pair of pliers; he glances sideways with a sly little smile.`, ["nam-lai"]],
  /* 20 */ [`A long grand palace corridor with columns and a red carpet; the contractor walks slowly holding a toolbox, his eyes glancing sharply to the side at a staircase; faint dotted lines on the floor show the path he memorises.`, ["nam-lai"]],
  /* 21 */ [`Mirror picture: the contractor in his elegant beige suit looks into a big standing mirror; in the mirror the SAME man, same face, wears a plain dark shirt and a blue-and-white checked scarf, with a resolute look.` + TOP, ["nam-lai"]],
  /* 22 */ [`A quiet narrow Saigon alley with three identical joined small houses, cream walls, blue doors; the contractor and the woman stand in front holding one suitcase, he shows her a ring of three keys.`, ["nam-lai", "ba-thiep"]],
  /* 23 */ [`Saigon alley: three gossiping neighbours, two women in ao ba ba and one man in a white undershirt, whisper behind their hands and look at a closed blue door; a thin light under the door.`, []],
  /* 24 */ [`Cut-away view of a house at night like a cross-section: below in ${CELLAR} the man in a white undershirt, sleeves rolled, digs with a short spade; above at the square hole in the tiled floor the woman kneels and pulls up a basket of earth with a rope.`, ["nam-lai", "ba-thiep"]],
  /* 25 */ [`Close-up from above of a floor of patterned cement tiles, red, cream and green; a square of six tiles is lifted slightly by a small iron hook, showing a thin dark gap below.` + HANDS, []],
  /* 26 */ [`Inside ${CELLAR} packed to the ceiling: stacked wooden crates, bundles of rifles wrapped in cloth, round metal boxes; the man in a white shirt holds up the oil lamp and looks at it all.` + TOP, ["nam-lai"]],
  /* 27 */ [`Close view of a wooden table: a thick hollowed wooden plank opened like a box with a rifle hidden inside; beside it a big basket of yellow marigold flowers and a crate of mangoes and pomelos with metal barrels barely showing under the fruit.` + HANDS, []],
  /* 28 */ [`The contractor stands seen from behind in the foreground at dusk, a roll of curtain cloth under one arm, looking across the street at ${PAL}; his long shadow on the road has the shape of a fighter with a rifle on his back.`, ["nam-lai"]],
  // ── Hồi 3
  /* 29 */ [`Khe Sanh in January 1968: an American base on a red-earth plateau among steep green misty mountains, big explosions of smoke and earth, ${GI} in plain steel helmets run and crouch behind sandbags.` + TOP, []],
  /* 30 */ [`(HyperFrames: bản đồ, ánh mắt dồn về Khe Sanh)`, []],
  /* 31 */ [`Inside a windowless room of the White House in 1968: the American president leans with both hands on a table over a big terrain model of green hills with a small airstrip, worried; two advisers beside him.`, ["johnson"]],
  /* 32 */ [`The front of ${SHOP}, green shutters closed, quiet; a small COMPLETELY BLANK white wooden board hangs from a string in the middle of the closed shutter, seen straight from the front, level; a pot of yellow marigolds by the door.` + NOBODY, []],
  /* 33 */ [`At dusk at the narrow back door of the shop: the owner holds the door half open with an oil lamp, three ${BD} slip inside one after another carrying small cloth bundles.`, ["ngo-toai"]],
  /* 34 */ [`${UP} crowded with very many ${BD} sitting close together with knees drawn up, eating rice balls quietly, some leaning on each other; seen from the corner of the room.`, []],
  /* 35 */ [`Bright festive Saigon street before Tet 1968 seen from an upstairs window between two shutter slats: crowds buying yellow marigolds, kumquat trees with orange fruit, watermelons, red paper decorations with nothing written.`, []],
  /* 36 */ [`The small pho shop squeezed between two tall 1960s villas; on the villa balconies relaxed American officers in plain light shirts drink coffee and look away, not noticing the shop with closed shutters.`, []],
  /* 37 */ [`The young student, in his light-blue short-sleeved shirt, dark-blue shorts and rubber sandals exactly as in his sheet, sits on the doorstep of the closed pho shop pretending to play with marbles, his big eyes watching the street sideways; an American jeep passes behind; no signboard.`, ["lap"]],
  /* 38 */ [`Two identical big trays of Tet food side by side on one long table, square green banh chung cakes on the left, long round green banh tet cakes on the right; a man in a brown northern jacket on the left and a man in a southern ao ba ba on the right look at each other in surprise.` + TOP, []],
  /* 39 */ [`(HyperFrames: hai tờ lịch, Tết miền Bắc 29/1, Tết miền Nam 30/1)`, []],
  /* 40 */ [`Two ${LIB} in a forest hut hold two different paper calendars with only blank squares, one square circled red on each in a different place; they look at each other puzzled, scratching the head.`, []],
  /* 41 */ [`Night in a central Vietnamese coastal town: explosions and orange fire behind palm trees and tiled roofs, townspeople at their windows look out surprised; Tet lanterns on the street.`, []],
  /* 42 */ [`Under a lamp a hand puts one more red pin on a big plain hand-drawn city plan that already has five pins; the new pin stands on a white square building with a wall.` + HANDS + TOP, []],
  /* 43 */ [`In a dim warehouse the sturdy commander stands before a row of about fifteen ${BD}; several of them look like office clerks with round glasses, neat hair and pens in the shirt pocket.`, ["ba-den"]],
  /* 44 */ [`Night inside a dim Saigon warehouse: the young commando in his white shirt and checked scarf sits on a wooden crate, smiling shyly, holding a small folded red silk scarf meant as a gift; two older comrades in plain brown and blue civilian shirts, NO uniforms, sit beside him and laugh kindly.`, ["vinh"]],
  // ── Hồi 4
  /* 45 */ [`Night: on the flat roof of the pho shop two ${BD} stand and look up, one arm of one man raised holding a small signal tube; two bright red flares fly up into the navy sky over the roofs of Saigon.` + TOP, []],
  /* 46 */ [`(HyperFrames: bản đồ hơn 100 đô thị)`, []],
  /* 47 */ [`Night: the contractor in a plain dark shirt drives a 1960s car, both hands on the wheel, tense eyes; ${BD} sit packed behind him; street lights pass by.`, ["nam-lai"]],
  /* 48 */ [`Night at the side iron gate of ${PAL}: a square cloth-wrapped package with a smoking fuse stands at the foot of the gate; three ${BD} crouch behind a tree nearby covering their ears and holding their breath, eyes on the package.`, []],
  /* 49 */ [`Close-up at night of a square cloth-wrapped package at the foot of an iron gate: the fuse has gone out, a tiny wisp of smoke, damp dark stains on the cloth, water drops; silence.` + NOBODY, []],
  /* 50 */ [`Night: ${BD} take cover behind bricks and concrete columns in an unfinished building with bamboo scaffolding, holding rifles, exhausted but resolute, facing the lit street on the right; bullet marks on the walls.`, []],
  /* 51 */ [`Night inside a 1960s radio station: four ${BD} rush into a studio with big tape machines, dials and glass window; two technicians in white shirts raise their hands in surprise.`, []],
  /* 52 */ [`Close view of one old silver studio microphone on a desk in a dark empty radio studio, one lamp shining on it, an empty chair, a reel tape machine standing still.` + NOBODY, []],
  /* 53 */ [`Night: a high plain white compound wall with a jagged round hole one metre wide at its foot, dust drifting, broken bricks; behind the wall rises a big modern white SIX-STOREY flat-roofed concrete office block of the 1960s, its whole front covered by a white concrete lattice grid, NO red tiles, NO pitched roof.` + NOBODY + TOP, []],
  /* 54 */ [`Night garden seen from inside: the sturdy man in the dark-grey shirt crouches and climbs through a small JAGGED broken hole with loose red bricks at the foot of a high plain white wall, two companions in plain civilian shirts and checked scarves behind him; broken bricks and dust on the grass; big round concrete flower planters.` + NIGHT, ["ba-den"]],
  /* 55 */ [`Night garden: the commander and the young commando crouch side by side behind a big round concrete flower planter, the commander puts one hand on the young man's shoulder, both look toward a distant gate; behind them ${EMB}.` + NIGHT, ["ba-den", "vinh"]],
  /* 56 */ [`Night view from high above: ${EMB}; a few small men crouch behind round concrete flower planters on the lawn around the building; the wide street outside the wall is completely empty, long and silent; a thin pale line of dawn at the horizon.`, []],
  /* 57 */ [`Dawn garden with soft yellow morning light: a row of fifteen pairs of worn black rubber sandals with folded blue-and-white checked scarves on the green lawn, in front of a high plain white wall with one jagged hole; behind the wall rises ${EMB}.` + NOBODY, []],
  /* 58 */ [`A young Vietnamese countrywoman with long black hair and a light-violet ao ba ba stands seen from the side at the bamboo gate of a southern village by a canal, a pink-red silk scarf in her hands, looking down the empty path; evening light.`, []],
  // ── Hồi 5
  /* 59 */ [`Hue at dawn in 1968: ${LIB} stream through the great gate of ${HUE}, ALL seen from the back, mist on the moat.` + TOP, []],
  /* 60 */ [`The massive three-tier brick flag tower of Hue citadel seen from below, its tall white pole rising out of the top of the picture; ${LIB} stand guard on the tiers; grey cloudy sky.` + TOP, []],
  /* 61 */ [`Side view of a ruined street in Hue: on the LEFT ${LIB} crouch behind a broken garden wall looking RIGHT; on the RIGHT ${GI} in plain steel helmets crouch behind a stone doorway looking LEFT; a small ruined courtyard between them; the two sides face each other.`, []],
  /* 62 */ [`${HUE} under heavy bombardment: walls and yellow-tiled roofs collapsing, big clouds of grey dust and orange fire, rain.` + NOBODY, []],
  /* 63 */ [`Rainy grey day in Hue: a small family altar stands among the ruins of a house, many burning incense sticks, an empty rice bowl with chopsticks, one lost child's sandal beside it.` + NOBODY, []],
  /* 64 */ [`Inside a damaged Hue house: a long table laid for the Tet meal, green banh chung cake, many bowls, but most of the stools are empty; one old woman in a dark ao dai sits alone at the end, head bowed; a hole in the roof lets in rain.`, []],
  // ── Hồi 6
  /* 65 */ [`Night: ${ARVN} stand in a Saigon street, one points up with his arm at a thin fading red smoke trail that leads down exactly to the roof of the small pho shop.`, []],
  /* 66 */ [`Morning: ${ARVN} surround the front of ${SHOP}, rough and hostile, rifles in their hands, a military truck beside; the street is empty.` + TOP, []],
  /* 67 */ [`Inside ${DOWN}, dark, shutters closed: four ${ARVN} sit motionless at the empty tables in the shadows, all staring at the closed door, waiting like a trap; thin lines of light through the shutters.`, []],
  /* 68 */ [`Inside the dark pho shop: the young student stands at the closed door with one hand on the latch, frightened eyes, forcing a calm face; behind him the big dark shadow of a helmeted soldier hides beside the wall.`, ["lap"]],
  /* 69 */ [`The closed door of the shop seen from outside like a giant open mousetrap: a man in a white shirt with a bicycle steps toward the half-open green shutter, inside only darkness and several pairs of eyes.`, []],
  /* 70 */ [`Close-up of the young student at the half-open door winking one eye at a visitor outside, his face tense, a sweat drop; in the background a soldier's shadow turns its head toward him.`, ["lap"]],
  /* 71 */ [`Evening: the young student, fully dressed in dry clothes, walks out onto ${BALC} holding a bundle of dripping wet clothes with both hands; a suspicious soldier watches him from the doorway behind.`, ["lap"]],
  /* 72 */ [`Dark evening, flat navy sky, yellow lamp light in the doorway: on ${BALC} an angry soldier in a plain olive uniform and helmet shouts from the doorway, mouth wide open, one arm raised; the young student in front throws ONE wet light-blue shirt up over the railing, water drops flying; no other laundry.`, ["lap"]],
  /* 73 */ [`View from the street below at evening: high on the green iron balcony a wet light-blue shirt hangs crooked from an empty thin metal pole; in the foreground a man in a white shirt on a bicycle seen from the back has stopped and looks up.` + TOP, []],
  // ── Hồi 7
  /* 74 */ [`A Saigon avenue the morning after the battle: damaged shop-houses, smoke, broken bricks, an overturned cyclo, ${ARVN} walk down the street; grey sky.`, []],
  /* 75 */ [`Saigon townspeople peek out from behind half-closed doors and shutters along a narrow street, worried faces, nobody comes out; the street in the middle is empty.`, []],
  /* 76 */ [`A cheerful American man in a plain olive shirt stands beside a big paper chart with plain rising bars and points at it with a wooden stick, satisfied smile; three reporters sitting in front seen from the back scratch their heads and look at each other doubtfully; a bright 1960s meeting room with a ceiling fan.`, []],
  /* 77 */ [`Evening in ${HOUSE68}: father, mother and two children sit on the sofa with dinner trays, the blue-white light of the television on their faces, seen from the side.`, [], NOTV],
  /* 78 */ [`Seen over the shoulders of a shocked American couple on the sofa in ${HOUSE68}: on the rounded television screen, in black and white, soldiers with white helmets run crouching along the high white embassy wall with a hole in it.` + TOP, [], NOTV],
  /* 79 */ [`The American news anchor, wearing a plain steel helmet and a light field jacket, stands among the ruins of a street in Hue holding a microphone, serious face; a cameraman with a big old film camera beside him.`, ["cronkite"]],
  /* 80 */ [`The American news anchor sits at his television news desk in a 1968 studio, grave look straight at the viewer, one hand on a sheet of paper with plain lines, a pair of glasses on the desk; big studio cameras at the sides.` + TOP, ["cronkite"], NOTV],
  /* 81 */ [`The American president sits at his big desk in the Oval Office at night before old television cameras, tired and grave, hands folded on the desk; dark window behind.` + TOP, ["johnson"], NOTV],
  /* 82 */ [`The American president seen from the side stands up from his desk and walks away from an empty leather chair, head lowered; the studio lamps still shine on the empty chair.`, ["johnson"]],
  /* 83 */ [`Paris, May 1968: a big conference hall with tall windows and chandeliers, two delegations in dark suits sit facing each other across a long green table; through the window the Eiffel Tower in spring sunshine.`, []],
  // ── Kết
  /* 84 */ [`Night: the quiet pho shop with closed shutters under a street lamp, two thin trails of red light fade in the navy sky above the roof.` + NOBODY, []],
  /* 85 */ [`An old wooden balance scale on a table: on the lower left pan a tiny plain oil lamp with a bright flame, on the higher right pan a heap of small stone castle gates and towers; the small lamp weighs more.` + NOBODY, []],
  /* 86 */ [`Small row of sixteen ${BD} seen from the back stand side by side before a gigantic wall made of countless olive helmets; through a small hole in that wall bright light shines on them.`, []],
  /* 87 */ [`Many old newspapers with only plain grey lines and one picture of a white wall with a hole fly out over a globe; people of different countries look up at them.`, []],
  /* 88 */ [`A row of sixteen small oil lamps on a dark wooden shelf: fifteen are out with thin wisps of smoke, only one is still burning.` + NOBODY, []],
  /* 89 */ [`1973: the owner, now thinner with whiter hair, in simple clothes with a small cloth bag, steps off a wooden boat onto a sunny quay; the family of the young student runs to him with open arms.` + TOP, ["ngo-toai"]],
  /* 90 */ [`A small old pho shop in Ho Chi Minh City today: cream walls, green shutters, a balcony with a green railing, wooden tables, steam; above the door one wide COMPLETELY BLANK cream signboard with a red border seen straight from the front, perfectly flat and level; motorbikes parked outside, morning sun.`, [], TODAY],
  /* 91 */ [`Today inside the small old pho shop: the silver-haired man sits at a wooden table telling a story to three young visitors who listen closely; old black-and-white photos of plain silhouettes hang on the wall.`, ["lap-gia"], TODAY],
  /* 92 */ [`Close view of one big steaming bowl of pho on a wooden table by the open door of the old shop today, chopsticks and lime beside it, morning light; an empty stool in front, the green balcony and the sunny street behind.` + NOBODY, [], TODAY],
];
// ảnh thứ hai cho câu dài: [prompt, nhân vật, thời điểm cắt (tỉ lệ câu), END riêng]
const EXTRA = {
  "43b": [`Five office-clerk-looking ${BD} practise in a yard behind a wall: crouching, crawling with wooden sticks instead of rifles, one with round glasses sweating; the commander watches with crossed arms.`, ["ba-den"], 0.6],
  "44b": [`Dream bubble picture: above the smiling young commando floats a soft cloud showing a simple southern wedding at a bamboo gate with green coconut-leaf arch, a bride in a red ao dai; he looks up at it at night.`, ["vinh"], 0.45],
  "57b": [`Dawn garden in front of ${EMB}: the commander lies unconscious on his side on the grass beside a round concrete planter, eyes closed, no blood; two ${MP} stand over him looking down.`, ["ba-den"], 0.52],
  "66b": [`Hostile arrest: two ${ARVN} grip the arms of the old pho shop owner in his white apron and push him toward a military truck; he holds his head high; more arrested men in white shirts with bound hands behind him.`, ["ngo-toai"], 0.45],
  "70b": [`The young student sits on the tiled floor in the dark corner of the shop hugging his knees, head bowed, a broken pho bowl beside him; the big shadow of a helmeted soldier covers the wall.`, ["lap"], 0.5],
  "72b": [`Close-up against the evening sky: a wet light-blue shirt caught crooked on the tip of an empty thin metal pole on the balcony, water drops falling.` + NOBODY, [], 0.45],
  "73b": [`A man in a white shirt on a bicycle quickly rides away down a small Saigon alley at evening, seen from the back, other people quietly turn around too; the balcony with the hanging shirt far behind.`, [], 0.5],
  "75b": [`Endless rows of soft floppy green hats and blue-and-white checked scarves laid on green grass under a grey sky, stretching to the horizon, a thin line of incense smoke.` + NOBODY, [], 0.47],
  "91b": [`Close-up of the silver-haired man today smiling gently with shining eyes, looking up at a dove-white cloud through the open door; warm morning light, steam from a bowl in front.`, ["lap-gia"], 0.5, TODAY],
  "92b": [`Wide final view today: the small old pho shop on a sunny street in the morning full of customers of all ages eating pho together, the silver-haired man standing at the door with a warm smile; above the door one wide COMPLETELY BLANK cream signboard with a red border seen straight from the front.`, ["lap-gia"], 0.6, TODAY],
};
const HF = { 30: "khe-sanh", 39: "hai-tet", 46: "do-thi" }; // cảnh n -> hyperframes/<tên>.mp4

const pad = (n) => "s" + String(n).padStart(3, "0");
const lines = [];
for (const l of fs.readFileSync(DIR + "kich-ban.md", "utf8").split(/\r?\n/)) { const m = l.match(/^(\d+)\.\s+(.*)$/); if (m) lines.push(m[2]); }
if (lines.length !== S.length) throw new Error(`kịch bản ${lines.length} câu, prompt ${S.length}`);
const job = (id, image, chars, end) => ({ id, refs: ["ref-style-2.jpg", ...chars.map((k) => `ref-${k}.jpg`)], prompt: STYLE + (chars.length ? CAST : "") + image + (end || END) });
const jobs = [];
const scenes = lines.map((text, i) => {
  let title; const m = text.match(/`\[([^\]]+)\]`\s*/);
  if (m) { title = m[1].replace(/\s*\|\s*/g, "\\N"); text = text.replace(m[0], ""); }
  const [image, chars, end] = S[i], n = i + 1;
  for (const k of chars) if (!characters[k]) throw new Error("nhân vật " + k);
  const s = { narration: text.replace(/\s*⚠.*$/, "").trim(), image };
  if (title) s.title = title;
  if (chars.length) s.characters = chars;
  if (!HF[n]) jobs.push(job(pad(n), image, chars, end));
  const e = EXTRA[n + "b"];
  if (e) { jobs.push(job(pad(n) + "b", e[0], e[1], e[3])); s.shots = [{ image: pad(n) + "b", at: e[2] }]; }
  return s;
});
for (const n of [1]) scenes[n - 1].titleSize = 92;

// camera accents (src/camera.py): punch, whip, shake, black
const Z = (x, y, z, t = 0) => ({ t, x, y, z });
const PUNCH = (x, y, z, shake) => ({ path: [Z(0.5, 0.5, 1), Z(x, y, z, 0.45), Z(x, y, z * 1.03, 1)], ease: "out", ...(shake ? { shake: { at: shake, dur: 0.4, amp: 0.006 } } : {}) });
const WHIP = (dir) => ({ whip: { dir, dur: 0.3 }, path: [Z(0.5, 0.5, 1.07), Z(0.5, 0.5, 1, 1)] });
const BLACK = (s) => ({ black: s, path: [Z(0.5, 0.5, 1), Z(0.5, 0.5, 1.06, 1)] });
const SHAKE = { path: [Z(0.5, 0.5, 1.05), Z(0.5, 0.5, 1, 1)], shake: { at: 0.2, dur: 0.5, amp: 0.01 } };
const TILT_DOWN = { path: [Z(0.5, 0.3, 1.25), Z(0.5, 0.7, 1.25, 1)], ease: "inout" };

const CAMERA = {
  3: PUNCH(0.5, 0.6, 1.35), 14: PUNCH(0.5, 0.45, 1.3), 16: WHIP("left"), 21: PUNCH(0.6, 0.4, 1.25), 29: SHAKE, 32: WHIP("right"),
  49: PUNCH(0.5, 0.6, 1.35), 53: SHAKE, 57: BLACK(0.4), 62: SHAKE, 65: WHIP("left"), 77: WHIP("right"), 88: BLACK(0.4),
};
// clip AI: videos/v2/<id>-omni.mp4 (hoặc -noi = clip nối) → videos/<id>.mp4
const CLIPS = [];
fs.mkdirSync(DIR + "videos", { recursive: true });
for (let n = 1; n <= S.length; n++) {
  const id = pad(n), src = HF[n] ? `hyperframes/${HF[n]}.mp4` : ["noi", "omni"].map((k) => `videos/v2/${id}-${k}.mp4`).find((f) => fs.existsSync(DIR + f));
  if (!src || !fs.existsSync(DIR + src)) continue;
  fs.copyFileSync(DIR + src, DIR + `videos/${id}.mp4`); CLIPS.push(id);
  scenes[n - 1].video = HF[n] ? "hf" : "omni";
  if (HF[n]) { scenes[n - 1].veoAudio = false; delete scenes[n - 1].title; }
}
for (const [n, c] of Object.entries(CAMERA)) { const s = scenes[n - 1]; if (CLIPS.includes(pad(n))) continue; s.camera = c; }

const SLUG = "1968-tet-mau-than";
const project = {
  title: "Tết Mậu Thân 1968", series: "Tập lẻ", preset: "cartoon-flat", format: "9:16", imageProvider: "manual",
  animate: CLIPS.length ? "flow" : "none", animateScope: "marked", clipSpeed: "original", veoAudio: { volume: 1, lufs: -24 },
  motion: "alternate", pace: { tail: 2.5 }, tts: "manual",
  voiceNote: "vibi.pro, giọng Tuấn Anh = ElevenLabs HG0MlJIknmaXREpTckfK, eleven_v3, stability 0.5, speed 1, lời từ tts-ngat-nhip.txt",
  brand: { logo: "auto", watermark: null, logoWidth: 0.18, logoOpacity: 0.7, logoBlur: 0.8, logoMarginX: 0.06 },
  loudnorm: -16, music: `projects/tap-le/${SLUG}/music/bgm.wav`, musicStart: 0, musicVolume: 1.0, subtitles: false, titleStyle: { marginV: 190 },
  characters, scenes,
};
fs.writeFileSync(DIR + "project.json", JSON.stringify(project, null, 1) + "\n");
fs.writeFileSync(DIR + "flow-jobs.json", JSON.stringify(jobs, null, 1) + "\n");
console.log(`project.json: ${scenes.length} cảnh; flow-jobs.json: ${jobs.length} ảnh; clip: ${CLIPS.join(" ") || "chưa có"}`);
// Biển BLANK phải chèn chữ: s001 s005 PHỞ BÌNH, s017 MAI HỒNG QUẾ / TRANG TRÍ NỘI THẤT, s032 NGHỈ TẾT, s066 s090 s092b PHỞ BÌNH (và s010 nếu có biển).
