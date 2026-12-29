// usage: node build-project.mjs  -> flow-jobs.json (mỗi ảnh một job) + project.json. Tập lẻ "Đường Trường Sơn" (1959–1975).
// Cảnh k = dòng k của kich-ban.md (98 cảnh). EXTRA = ảnh thứ hai (b), thứ ba (c) cho câu dài: [prompt, nhân vật, cụm chữ trong câu bắt đầu ảnh này, END riêng]. HF = cảnh HyperFrames, không gen ảnh.
import fs from "node:fs";
import { fileURLToPath } from "node:url";
const DIR = fileURLToPath(new URL(".", import.meta.url));

const characters = {
  "bam": { name: "Võ Bẩm, người mở đường 559", look: "officer of 44, square face, plain olive uniform" },
  "sinh": { name: "Nguyễn Viết Sinh, chiến sĩ gùi hàng", look: "small wiry porter of 22, brown clothes" },
  "dam": { name: "Nguyễn Đàm, binh trạm trưởng", look: "officer of 40, lean, plain olive uniform" },
  "phan": { name: "Phạm Thị Phàn, nữ lái xe Trường Sơn", look: "tiny woman driver of 20, two braids" },
  "khang": { name: "Nguyễn Khang, Binh trạm 34", look: "witty soldier of 30, soft cap" },
  "nguyen": { name: "Đồng Sỹ Nguyên, Tư lệnh Trường Sơn", look: "tall commander of 48, crew cut" },
  "mai": { name: "Lê Thị Mai, thanh niên xung phong", look: "young volunteer woman, short bob hair" },
};

const STYLE = "Create a NEW image. Use the first attached cartoon image ONLY as the art-style reference: copy ONLY its drawing style, NEVER its content: do not copy any people, children, buildings, gates, trees or pink blossoms from it. Drawing style: a simple TV-cartoon look, big heads, simplified bodies, round white eyes with black dot pupils, bold simple eyebrows, simple line nose, simple mouth, very flat solid colours, thick uniform black outlines, no shading, no gradients, no texture, bright even light. Colours vivid and eye-catching like a bright TV cartoon (clear blue sky with white clouds for day scenes, lush fresh-green jungle, red-brown earth roads, warm wood, orange accents), strong clean contrast, no pale or washed-out areas. Night, cave and sad scenes stay flat too: flat navy sky, flat dark walls, flat yellow lamp light. ";
const CAST = "The other attached images are APPROVED character sheets: draw those characters with EXACTLY the same face, hair and clothes as in their sheets (do not copy the sheet layout or the beige background). ";
const END = " Characters large in the frame (about 60% of the frame height) unless the shot is a wide view; frame full edge to edge with period details, three depth layers. Every person has EXACTLY two arms and two hands. Historically accurate for Vietnam and Laos in the 1960s and early 1970s: no modern objects, no smartphones, no flat screens. No flags at all. No badges, no insignia, no rank stars, no unit patches, no numbers or markings on uniforms, vehicles or aircraft. No blood, no wounds, no gore, no dead bodies, no skeletons, no weapons pointed at anyone. NO pink or white blossoms anywhere: no cherry trees, no peach trees, no flowering trees, no falling petals. No old man with a grey goatee. No text, no letters, no numbers, no captions, no watermark anywhere; any sign, board, paper, book or map is BLANK or shows ONLY plain lines, never letters, never fake words. Generate exactly 1 image, vertical 9:16.";
const TOP = " Keep the top quarter of the frame simple (sky, leaves, rock wall or darkness), room for a big title.";
const NOBODY = " Nobody in the scene: no people, no figures, no faces.";
const HANDS = " Only hands visible, no faces.";
const OLDT = "Historically accurate for Vietnam and Laos in the 1960s and early 1970s: no modern objects, no smartphones, no flat screens.";
const TODAY = END.replace(OLDT, "Set in Vietnam in recent years, simple and calm, no smartphones, no screens.");
const FLAG = END.replace(OLDT, "Historically accurate for Saigon on 30 April 1975.").replace("No flags at all.", "Exactly one flag in the picture, as described, no other flags.");
if (TODAY === END || FLAG === END) throw new Error("END thay không được");
// hằng số để mọi cảnh khớp nhau
const DEV = "an old battered portable 1960s radio tape recorder: a dark-brown box with a carrying handle, two small round tape reels on the front, one round speaker grille, a bent silver antenna and a strip of cloth tape on one corner";
const SOL = "young Vietnamese soldiers of the jungle road in plain olive-green uniforms, soft plain olive cloth caps with nothing on them, black rubber sandals, clean-shaven";
const M59 = "Vietnamese men of 1959 disguised as loggers in plain brown and indigo peasant clothes, cloth head scarves, rubber sandals, clean-shaven";
const VOL = "young adult Vietnamese road volunteers in plain dark-green and brown work clothes, soft cloth hats, rubber sandals";
const TRUCK = "an old rounded olive-green 1960s army cargo truck with a canvas-covered bed and fresh leaves tied all over it, no markings";
const TRUCKS = "old rounded olive-green 1960s army cargo trucks with canvas-covered beds and fresh leaves tied all over them, no markings";
const B52 = "huge dark-grey B-52 bombers with very long swept-back wings and eight engines hanging in pairs under the wings, no markings";
const F4 = "small grey fighter jets with bent wing tips, no markings";
const GUN = "a big dark-grey four-propeller AC-130 cargo aircraft with straight high wings and two gun barrels sticking out of its LEFT side, no markings";
const SENS = "a fake metal plant: a thin dark-green metal tube stuck in the ground like a spike, with four stiff thin leaf-like antenna twigs on top, looking almost like a small jungle shrub";
const SENP = "a dark-green metal tube with short antennas hanging under a small green parachute caught in high jungle branches";
const JUNG = "dense tall green jungle of the Truong Son mountains with vines, ferns and steep limestone hills";
const ROAD = "a narrow winding red-earth jungle road";
const PORT = "a tall wooden back frame loaded high with tightly tied sacks";
const CAVE = "a dark cave mouth at the foot of a grey limestone cliff";
const ROCK = "one single gigantic grey boulder, as big as a house, completely sealing the foot of a limestone cliff";
const US = "American airmen in plain olive-green flight suits with nothing written on them";
const NIGHT = " Night, flat navy sky.";
const BA = ["bam"], SI = ["sinh"], DA = ["dam"], PH = ["phan"], KH = ["khang"], NG = ["nguyen"], MA = ["mai"];

const S = [
  // ── Hook
  /* 1 */ [`Night in ${JUNG}: in the foreground, very large, ${SENS}, small white sound waves enter its twigs; behind it a dark empty jungle gorge.` + NOBODY + NIGHT, []],
  /* 2 */ [`Night sky over a narrow jungle gorge between steep limestone cliffs: three ${B52} fly in a triangle high above, and the whole gorge below glows with a long row of orange explosions and rolling smoke.` + NOBODY, []],
  /* 3 */ [`Night: ${ROAD} at the bottom of a rocky gorge, completely EMPTY, no vehicles at all; fresh round smoking craters on both sides, drifting grey smoke, a few glowing embers on burnt branches.` + NOBODY, []],
  /* 4 */ [`Night in a rocky jungle gorge: an empty clearing with only smoke, bent ferns and one big owl on a broken branch looking around in surprise with huge round eyes.` + NOBODY, []],
  /* 5 */ [`Night, close view: ${DEV}, stands alone on a flat mossy rock among ferns, large in the middle of the frame, its two reels turning, white sound waves come out of the speaker; thin smoke behind.` + NOBODY, []],
  /* 6 */ [`Night jungle: two ${SOL} crouch behind ferns with a cheeky satisfied smile and look at ${DEV}, which stands on a flat mossy rock in front of them; one of them holds one finger to his lips.`, []],
  /* 7 */ [`Wide high view of endless ${JUNG} in daylight: very many separate columns of smoke rise over the green mountains to the horizon, high above in the sky several ${B52} in rows drop long lines of small dark bombs.` + NOBODY, []],
  /* 8 */ [`Daylight over ${JUNG}: a low grey propeller plane without markings drops many thin dark-green metal tubes; dozens of them fall in the sky, some under small green parachutes, others already stand between the ferns like strange plants.` + NOBODY, []],
  /* 9 */ [`Late afternoon: ${ROAD} winds unbroken over green mountains to the horizon between many round old bomb craters; a long line of small ${TRUCKS} keeps driving on it in warm orange light.`, []],
  /* 10 */ [`Sunny morning at the start of ${ROAD} leading under huge green trees into the mountains, seen from the traveller's eye level like an invitation; sunbeams between the leaves, butterflies, an old wooden signpost with one COMPLETELY BLANK board on the left.` + NOBODY, []],
  // ── Hồi 1
  /* 11 */ [`A simple office in Hanoi in 1959 with ochre walls and green shutters: the officer with the square face stands upright before a big wall map that shows only plain green mountains and one thin dotted line, he listens gravely and nods.`, BA],
  /* 12 */ [`Edge of a deep jungle in 1959: a long line of ${M59} carrying axes, saws and bundles walks away along a stream into the trees, looking innocent.`, []],
  /* 13 */ [`Jungle twilight: a line of ${M59} walks barefoot-quiet on stones in a stream so that no footprints remain; the first man turns to the viewer with one finger on his lips.`, []],
  /* 14 */ [`Misty August dawn at the foot of high green mountains: a small group of ${M59} in single file climbs a steep path, each carrying a heavy long bundle wrapped in brown cloth on his back; seen from behind and below.`, []],
  /* 15 */ [`Rainy jungle: ${M59} pull each other up a slippery steep rock with a vine rope, heavy wrapped bundles on their backs, wet leaves, determined faces.`, []],
  /* 16 */ [`${JUNG}: a very long line of porters in plain olive and brown clothes with ${PORT} on every back winds up the mountain on a narrow path, tiny at the top and large in front, seen from behind.`, []],
  /* 17 */ [`Portrait in the jungle: the small wiry young porter stands with ${PORT} on his back that rises above his head, both hands hold the shoulder straps, he smiles brightly and honestly at the viewer; sunbeams.`, SI],
  /* 18 */ [`Funny size comparison on a jungle path: the small wiry young porter bends deeply forward under an enormous load of sacks on his back frame, bigger and heavier than himself, step by step uphill, sweat drops, teeth clenched but cheerful eyes.`, SI],
  /* 19 */ [`Close view from behind of a porter's shoulder in a worn brown shirt: a wide rough woven strap presses deep into the cloth, the shirt is rubbed thin and patched there, sweat drops; a hand grips the strap. No wound, no blood, no bare skin.`, []],
  /* 20 */ [`Heavy rain at a leaf-roof jungle shelter in 1962: the small wiry young porter and three thin comrades sit around a small smoking pot with boiled bamboo shoots, hungry faces, each with a tin bowl; rain curtains outside.`, SI],
  /* 21 */ [`Inside the same leaf shelter: a row of full rice sacks stands dry under a cover, neatly tied and untouched; the small wiry young porter gently pulls the cover over them against the rain, his own tin bowl with bamboo shoots on the ground.`, SI],
  /* 22 */ [`A wide green mountain landscape with many ridges one behind the other: a thin dotted path goes over all of them to the horizon; the small wiry young porter with ${PORT} walks along the nearest ridge, seen from the side, big sky.`, SI],
  /* 23 */ [`(HyperFrames: vòng Trái Đất)`, []],
  // ── Hồi 2
  /* 24 */ [`A jungle supply station: a mountain of sacks, wooden crates and drums is piled up high under the trees; three exhausted porters with empty back frames stand before it and look up, scratching their heads.`, []],
  /* 25 */ [`Morning: a long row of ${TRUCKS} drives one behind the other around the bends of ${ROAD} in green mountains, the first truck very large in front, its young driver leans out of the window and laughs.`, []],
  /* 26 */ [`Dusk: ${TRUCK} rattles toward the viewer on ${ROAD}, a huge red dust cloud behind it, two yellow light beams, engine noise as white zigzag lines; birds fly up from the trees.`, []],
  /* 27 */ [`Daylight: exactly three ${F4} dive toward a narrow road on a steep green mountain pass, small dark bombs fall, brown earth fountains and smoke along the road.` + NOBODY, []],
  /* 28 */ [`1968, a hidden jungle parking place: very many ${TRUCKS} stand close together in long still rows under the trees; a young driver holds an empty jerrycan upside down, one single drop falls from it, worried face.`, []],
  /* 29 */ [`Quang Binh in 1968: a line of ${SOL} walks up to their knees through a wide brown swamp, each carries on his back a cloth backpack with a bulging transparent plastic bag of pale-yellow fuel inside; grey sky, reeds.`, []],
  /* 30 */ [`Wide high view: an endless curved line of hundreds of tiny ${SOL} with bulging backpacks crosses a huge brown mud swamp; at the far end on firm ground stand only two small olive-green tank trucks.`, []],
  /* 31 */ [`Evening at a jungle aid station: ${SOL} with tired pained faces sit in a row on a bamboo bench, fresh clean white cloth over their shoulders and backs; a young nurse in olive green pours water from a bowl over a cloth. Calm, sad, no wounds visible.`, []],
  /* 32 */ [`In a jungle hut by lamp light: the lean officer has taken off his cap and looks at a row of empty wet cloth backpacks hanging on a line, sad and firm, one fist on the wooden table.`, DA],
  /* 33 */ [`Busy jungle workshop under a leaf roof: ${SOL} bend sheets of tin around a log into tubes, others join black rubber hoses; pieces of pipe lie everywhere, hammers.`, []],
  /* 34 */ [`Side view of a green mountain pass in daylight like a clear picture: a long thin line of joined yellow-green bamboo pipes on wooden forks runs from the very top of the pass down the whole slope to a small olive tank truck at the bottom; a few tiny ${SOL} stand along the pipe.`, []],
  /* 35 */ [`(HyperFrames: bản đồ đường ống xăng)`, []],
  /* 36 */ [`Cab of a jungle truck in morning light, seen through the windshield frame: the tiny young woman driver with two braids sits proudly behind a big steering wheel and smiles, leaves around the window.`, PH],
  /* 37 */ [`Night: ${TRUCK} climbs an extremely steep winding road between two high rocks that form a gate to the starry sky, very many dark trucks follow behind; behind the wheel, small but clearly visible, the tiny young woman driver.`, PH],
  /* 38 */ [`Close view at night in a truck cab: the tiny young woman driver with two braids leans forward with blazing determined eyes, both hands clutch the big steering wheel, orange light from outside on her face, speed lines.`, PH],
  /* 39 */ [`Night: seen from the back of a racing truck, the steep mountain road behind it stands completely in bright orange flames between two high rocks; the leaf-covered line of trucks has just escaped and drives toward the viewer.`, []],
  // ── Hồi 3
  /* 40 */ [`Night under the trees: a young driver in olive green has just turned the key of ${TRUCK}, white engine sound lines; at once in the sky above the leaves dark planes appear, he looks up from the window with wide eyes.`, []],
  /* 41 */ [`Daylight in ${JUNG}: ${SOL} search in a wide line between the ferns, one looks behind a tree trunk, one lifts a big leaf; puzzled raised eyebrows, nobody else there.`, []],
  /* 42 */ [`Clear cutaway picture: ${SENS}, very large in the middle; the front of its tube is cut open and shows a small round microphone, coils, wires and batteries inside; its spike is in the red soil, ferns around.` + NOBODY, []],
  /* 43 */ [`High in a jungle tree: one of the ${SOL} climbs along a branch and reaches for a small green parachute from which ${SENP.replace("hanging under a small green parachute caught in high jungle branches", "hangs")}; below another soldier waves up to him, happy and begging.`, []],
  /* 44 */ [`A windowless American military computer hall in Thailand in 1968: two enormous grey-blue mainframe cabinets with turning tape reels and small coloured lamps, ${US} without helmets sit at desks with headphones and look at a wall map with only plain lines and light dots.`, []],
  /* 45 */ [`A big funnel in a bright office: a cartoon stream of very many green dollar-like banknotes without any writing falls into the top of a giant grey machine with lamps, out of the bottom comes only ${SENS}, small; a man in a suit wipes his forehead.`, []],
  /* 46 */ [`Jungle, EXACTLY TWO soldiers: on the left an angry young soldier, one of the ${SOL}, lifts a big wooden stick over ${SENS}; on the right the witty soldier from the character sheet (soft olive cloth cap with a visor, NOT a round helmet) grips the end of the stick with one hand to stop him and raises one finger of the other hand with a calm smile, he has an idea.`, KH],
  /* 47 */ [`Close view: the witty soldier squats beside ${SENS} and looks at it sideways with a sly smile and one raised eyebrow, his hand cupped behind his ear, making fun of it.`, KH],
  /* 48 */ [`Jungle: the witty soldier carefully unscrews the thin antenna twigs from the top of a dark-green metal tube, two comrades hold their breath behind him with fingers on their lips.`, KH],
  /* 49 */ [`Jungle truck park: the witty soldier holds ${DEV} close to the running engine of ${TRUCK}, white sound waves go from the engine into the recorder; a driver grins behind the wheel.`, KH],
  /* 50 */ [`Dusk at the mouth of a lonely rocky cave: ${DEV} stands on a rock right next to ${SENS}, white sound waves go from the recorder to the metal plant; a finger has just pressed a button on the recorder.` + HANDS, []],
  /* 51 */ [`Night: from a dark trench with ferns the witty soldier and two comrades look up at the sky, seen from behind; high above in the navy sky appear three ${B52} with white humming sound rings.`, KH],
  /* 52 */ [`Night: far below in an empty rocky valley many orange explosions flash where nobody is; in the foreground on a safe hill the witty soldier and three ${SOL} sit in a row like in a cinema and laugh with folded arms, seen from the side.`, KH],
  /* 53 */ [`Inside a noisy American helicopter over the jungle: ${US} watch a box with a round dial and a long hose that points down out of the open door like a sniffing nose; small wavy smell lines rise from the forest.`, []],
  /* 54 */ [`Funny jungle scene: several old metal buckets hang by ropes from tree branches in an empty clearing, wavy yellowish smell lines rise from them; one of the ${SOL} ties up the last bucket and pinches his nose with the other hand, laughing.`, []],
  /* 55 */ [`Daylight: a bare high wall of hard grey rock blocks a road under construction; two ${SOL} with pickaxes sit exhausted before it and look up cleverly at the sky, where a small plane appears; one winks.`, []],
  // ── Hồi 4
  /* 56 */ [`Night: ${GUN} flies slowly over dark mountains, very large and threatening in the frame, seen from its left side and below; moon, dark clouds.` + NOBODY, []],
  /* 57 */ [`Night, inside a dark aircraft: one of the ${US} looks at a round green screen that shows a small glowing white truck shape between black trees; green light on his face.`, []],
  /* 58 */ [`Close view at night in a truck cab: a young male driver in olive green sits stiff behind the wheel with wide frightened eyes looking upward, his hand trembles at the ignition key, sweat drops; a slanted beam of light outside.`, []],
  /* 59 */ [`A briefing room in 1971: a self-confident American officer in a plain khaki shirt with nothing on it stands with crossed arms before a big wall picture that shows only a black night sky on the left half and green trees on the right half; he smiles smugly.`, []],
  /* 60 */ [`Cartoon image of an idea: a big hand in a khaki sleeve wipes a dark-blue night sky and green trees off a wall picture with a cloth, and a tiny truck stands naked and alone on the empty beige area, looking startled.` + HANDS, []],
  /* 61 */ [`Command hut in the jungle at night: the tall commander with crew cut stands alone bent over a wide table with a hand-drawn map of only plain lines and a small wooden model of a four-propeller aircraft; an oil lamp, he thinks with narrowed eyes.`, NG],
  /* 62 */ [`Brilliant sunny day: ${TRUCK} drives straight toward the viewer, large, in full daylight out of a tunnel of green leaves, the young driver laughs broadly and leans out of the window; blue sky patches between the leaves, sunbeams.`, []],
  /* 63 */ [`Noon with a blazing sun: a row of ${TRUCKS.replace(" and fresh leaves tied all over them", "")} stands completely exposed on a bare open red-earth plain; above them the blue sky is full of ${F4}; drivers look up in horror.`, []],
  /* 64 */ [`${JUNG}, daylight: under a completely closed roof of giant trees ${SOL} and ${VOL} build a new red-earth road with shovels, hoes and baskets; green light, the sky is not visible.`, []],
  /* 65 */ [`Daylight: ${VOL} stand on ladders and lay leafy branches on a long arched bamboo trellis that spans a red-earth road like a garden arbour; ${TRUCK} passes below in the shade.`, []],
  /* 66 */ [`Night: an old open mountain road seen from far above, EMPTY of trucks, but along it shine many pairs of small yellow lights in a row like a truck convoy.` + NOBODY + NIGHT, []],
  /* 67 */ [`Night, close view at the roadside: two yellow round light bulbs on a short bamboo stake, connected by wires to a black car battery on the ground; behind it the same again and again along the road; one of the ${SOL} connects the last wire with a sly smile.`, []],
  /* 68 */ [`Night: ${GUN} fires bright tracer lines down at pairs of small yellow lamps on bamboo stakes along an empty road; earth splashes, no trucks anywhere, and one lamp still shines cheekily.` + NOBODY, []],
  /* 69 */ [`Quiet night under big trees: a young driver sleeps deeply and happily in a hammock tied to his parked leaf-covered truck, a cap over his chest, moonlight, fireflies.`, []],
  /* 70 */ [`(HyperFrames: 130 km và 400 km)`, []],
  /* 71 */ [`American office in 1971: a smiling officer in a plain khaki shirt proudly unrolls an extremely long paper list with countless tiny plain truck pictures that rolls across the floor and out of the door.`, []],
  /* 72 */ [`A senate office with wooden panels in 1971: two sceptical men in suits with glasses look at a small paper heap and a gigantic heap of toy trucks beside it, one scratches his head, the other raises an eyebrow.`, []],
  // ── Hồi 5
  /* 73 */ [`Rainy grey afternoon: ${ROAD} beside a high limestone cliff, wet leaves, an abandoned soft cloth hat lies on a stone at the roadside, a shovel leans beside it; quiet and sad.` + NOBODY, []],
  /* 74 */ [`Afternoon in November: exactly three ${B52} high in a grey sky above a narrow road between steep limestone cliffs, long rows of small dark bombs fall, first smoke clouds at the horizon.` + NOBODY, []],
  /* 75 */ [`Eight ${VOL}, exactly four young women and four young men, run together from a road with shovels into ${CAVE}, helping each other, seen from behind; dust in the background.`, []],
  /* 76 */ [`Dust and shaking lines: a gigantic grey boulder breaks off a limestone cliff and comes down in front of ${CAVE}, clouds of grey dust, small stones fly.` + NOBODY, []],
  /* 77 */ [`${ROCK}; three desperate ${VOL} press their ears and hands against the rock and listen, eyes wide.`, []],
  /* 78 */ [`Before ${ROCK}: an army engineer in olive green slowly puts a small wooden box of explosives back on the ground and shakes his head, a comrade covers his face with one hand.`, []],
  /* 79 */ [`Close view: careful hands push a long thin tube into a narrow dark crack beside a huge grey rock, another hand pours thin white rice soup from a tin bowl into a small funnel at the end of the tube.` + HANDS, []],
  /* 80 */ [`Dusk in the rain: a young woman volunteer sits leaning against ${ROCK}, her forehead and one palm on the stone, eyes closed, listening, tears; a small oil lamp beside her.`, []],
  /* 81 */ [`Quiet close view at the foot of a huge grey rock: EXACTLY EIGHT small soft cloth hats, in two neat rows of FOUR and FOUR, lie on the grass, a few small burning incense sticks before them, thin smoke, soft evening light.` + NOBODY, []],
  // ── Hồi 6
  /* 82 */ [`Early 1975 in a flat highland forest of the Central Highlands: ${SOL} in a long row, two men at each long hand saw, saw into the trunks of straight trees; no machines at all, sunbeams.`, []],
  /* 83 */ [`Clear close picture of one straight tree trunk: a hand saw has cut three quarters through the trunk from the left, a thin uncut quarter on the right still holds the tree upright; two hands pull the saw out carefully.` + HANDS, []],
  /* 84 */ [`View from high above: an unbroken thick green forest to the horizon like a carpet, no road visible anywhere; a small grey observation plane without markings circles over it.` + NOBODY, []],
  /* 85 */ [`Dusk in the forest in 1975: a long line of ${SOL} walks on stones through a stream without leaving footprints, hand saws on their shoulders wrapped in cloth; the first man turns to the viewer with one finger on his lips.`, []],
  /* 86 */ [`Before dawn: a big olive-green T-54 tank without markings rolls straight toward the viewer and pushes over a row of already sawn trees, trunks tip to both sides, splinters and dust, two yellow headlights.`, []],
  /* 87 */ [`Morning over a highland town with red-tiled roofs, red earth streets and thin smoke at the edge: joyful townspeople and ${SOL} meet in the street, waving hands and hats, an olive-green tank stands behind them.`, []],
  // ── Kết
  /* 88 */ [`(HyperFrames: mạng đường 20.000 km)`, []],
  /* 89 */ [`Endless quiet rows of simple white gravestones without any writing on a green hill between pine trees, one small burning incense stick before each stone, soft morning mist, seen in deep perspective.` + NOBODY, [], TODAY],
  /* 90 */ [`Vietnam today: before a limestone cliff with an opened cave entrance and moved rocks, careful workers in plain blue helmets and work clothes stand with bowed heads and hats in their hands around a small table with a bowl of burning incense.`, [], TODAY],
  /* 91 */ [`Vietnam today: an elderly Vietnamese man of 65 with short grey hair, clean-shaven, in a white shirt holds with both hands a framed old portrait photo; the photo shows exactly the young volunteer woman; his eyes are wet, he smiles softly.`, MA, TODAY],
  /* 92 */ [`Evening light: ${ROAD} with old bomb craters on both sides winds from the viewer's feet over many green mountain ridges into a golden sky.` + NOBODY, []],
  /* 93 */ [`High view: a red-earth jungle road ends at a huge bomb crater, but right before it a new small track already turns off into the green trees, ${VOL} with shovels wave ${TRUCK} onto the new track.`, []],
  /* 94 */ [`Three pictures side by side as three tall vertical panels with thick black borders: left panel a porter's back with a high load on a wooden back frame, middle panel a line of yellow-green bamboo pipes down a slope, right panel a green leaf arbour over a red road.`, []],
  /* 95 */ [`Evening in a Vietnamese village: a young woman in a new blouse sewn from plain olive-green parachute cloth looks at herself in a small hand mirror and smiles shyly; needle, thread and a rest of the green cloth on a wooden table.`, []],
  /* 96 */ [`Low heroic view: ${DEV}, large in the foreground on a flat mossy rock, small and brave under a huge navy sky in which three ${B52} look tiny and turn away.` + NOBODY, []],
  /* 97 */ [`Vietnam today, evening: a smooth modern asphalt mountain road with white edge lines winds through green mountains, colourful modern trucks and a bus drive with bright headlights; peaceful pink-free golden sky.`, [], TODAY],
  /* 98 */ [`Vietnam today, sunrise: a modern red truck seen from behind drives away on a winding asphalt road through high green mountains into golden light, white sound waves of its horn on both sides; at the roadside on a small grassy bank a simple stone memorial without writing with burning incense.`, [], TODAY],
];
const EXTRA = {
  "1b": [`Night, inside a dark American control room: a green line on a round green screen suddenly jumps up in high zigzags; a surprised man with headphones points at it, seen from the side; green light.`, [], "Máy nghe trộm"],
  "7b": [`Close low view: rows of dark bombs without markings fall diagonally through white clouds, the green jungle mountains far below.` + NOBODY, [], "gần bốn"],
  "11b": [`Night jungle at the foot of dark mountains in 1959: the officer with the square face pushes apart big leaves with one hand and looks into a dark unknown forest, a small lantern in the other hand.`, BA, "mở một"],
  "12b": [`Close view in a jungle camp in 1959: under a stack of cut logs a hidden long wooden crate peeks out; one of the ${M59} covers it with a palm leaf and whistles innocently.`, [], "vào rừng"],
  "13b": [`Jungle at dusk: a clay field stove dug into the ground, the smoke is led away through a long covered earth channel under leaves and disappears; two ${M59} cook rice there, no smoke rises.`, [], "nấu không khói"],
  "14b": [`Close view of a man's back in brown clothes climbing: on it a tightly tied long bundle wrapped in brown cloth, his hand on a bamboo walking stick; mist.`, [], "Tất cả"],
  "15b": [`Morning in a mountain village clearing: long bundles are unwrapped on banana leaves and show clean old rifles lying in a neat row and small wooden boxes; grateful Vietnamese men in brown clothes shake hands with ${M59}.`, [], "súng đạn"],
  "18b": [`Close view from the front: a heavily loaded porter's two feet in rubber sandals and a bamboo stick step onto a wet mossy stone, the shadow of a gigantic load falls on the path.` + " No face visible.", [], "Có hôm"],
  "20b": [`Close view: a tin bowl with only a few pale boiled bamboo shoots in thin water, held in two hands; rain drops around.` + HANDS, [], "phải ăn"],
  "21b": [`Jungle path in the rain: the small wiry young porter walks on with full rice sacks on his back frame and holds a big palm leaf over the sacks instead of over himself.`, SI, "Nhưng đó"],
  "26b": [`High view at dusk: a long red dust trail and a chain of small yellow headlights clearly betray a road through dark green jungle hills; far in the sky a small dark plane turns toward it.` + NOBODY, [], "Con đường"],
  "27b": [`River ferry landing in the jungle under attack: tall white water fountains in a brown river, a wooden ferry with one truck rocks, ${SOL} pull a rope.`, [], "từng bến"],
  "28b": [`Mountain road in 1968 cut off by a huge crater and fallen trees; before it a stopped olive-green tank truck; smoke at the horizon.` + NOBODY, [], "xăng không", ],
  "29b": [`Close view: two of the ${SOL} pour pale-yellow fuel from a metal drum through a funnel into a transparent plastic bag inside an open cloth backpack.`, [], "bọc xăng"],
  "30b": [`Close view at the edge of the swamp: tired muddy ${SOL} empty plastic bags one after another through a funnel into an olive-green tank truck; the last man wipes his face.`, [], "chỉ đủ"],
  "31b": [`Quiet dusk at the edge of a swamp: one wet cloth backpack hangs alone on a wooden stake, a soft cloth cap on top, a small burning incense stick in the ground.` + NOBODY, [], "Có người"],
  "33b": [`Close view: one of the ${SOL} pushes a long iron rod through a green bamboo stem to knock out the inside walls and looks through it like through a telescope at the viewer, one big round eye.`, [], "Vẫn thiếu"],
  "34b": [`Bottom of a slope: from the end of a yellow-green bamboo pipe on a wooden fork a pale-yellow stream of fuel runs into a metal drum; ${SOL} around it jump for joy.`, [], "rồi tự"],
  "37b": [`Close side view: the tiny young woman driver with two braids sits on a folded blanket so she can see over the big steering wheel, on tiptoe at the pedals, cheerful and concentrated; night in the truck cab.`, PH, "Cô nặng"],
  "38b": [`Night on the steep pass, seen from the front: a leaf-covered truck races toward the viewer, below its front only one small shaded lamp shines down on the road; three more trucks follow close behind, bright flare lights hang in the sky.`, [], "Cô nhấn"],
  "41b": [`Two puzzled ${SOL} squat in front of ${SENS} and look at it from both sides; behind them ${SENP}.`, [], "Chỉ thấy"],
  "43b": [`Inside a big white thought cloud over a jungle soldier's dreaming face: a pretty young village woman in a blouse of plain olive-green cloth turns around happily; the soldier holds a piece of green parachute cloth.`, [], "Anh muốn"],
  "44b": [`Night: from many metal plants in a dark jungle thin dotted lines rise to one high-flying propeller plane without markings, and from there one dotted line goes to a white building with antennas on the horizon.` + NOBODY, [], "chỉ chỗ"],
  "48b": [`Evening: the witty soldier and two comrades carry several dark-green metal tubes without antennas on their shoulders to the mouth of a lonely rocky cave in a deserted valley.`, KH, "rồi mang"],
  "49b": [`Close view: ${DEV}, held by two hands, while a third-party truck engine shakes in the background with sound lines; a thumb turns a knob.` + HANDS, [], "tiếng máy"],
  "50b": [`Dusk: the witty soldier and two comrades run away bent low with big steps through ferns, holding their caps, laughing quietly; far behind on a rock the small tape recorder.`, KH, "Rồi rút"],
  "52b": [`Close view on a cave wall: a hand scratches another short line with a piece of charcoal beside many plain tally strokes.` + HANDS, [], "hôm thì"],
  "53b": [`Close funny view: a sweating soldier of the jungle road under leaves sniffs under his own arm and pulls a face, wavy smell lines rise.`, [], "nhạy với"],
  "54b": [`Daylight: two ${F4} drop bombs on an empty clearing where only old metal buckets hang on trees; the buckets swing.` + NOBODY, [], "Sau này"],
  "55b": [`The same rock wall now broken to rubble by bombs, dust settles: ${SOL} and ${VOL} cheerfully clear the stones with baskets, shovels and iron bars and level a road.`, [], "rồi ra"],
  "57b": [`Night view from very high: ${GUN} tilts on its left side in a circle and sends a bright line of tracers down to a tiny truck on a jungle road.` + NOBODY, [], "và bắn"],
  "61b": [`Close view: the tall commander with crew cut lifts his head from the table, his eyes light up, behind him through the hut window the first bright sunlight of the morning breaks in.`, NG, "Chiếc máy bay"],
  "64b": [`High view: only an unbroken thick green jungle from above, but through one tiny gap in the leaves a truck driving on a hidden red road can just be seen.` + NOBODY, [], "gọi là"],
  "65b": [`${VOL}, two young women with watering cans and bamboo water tubes, water the climbing green plants on a leaf arbour over the road, smiling, drops glitter.`, [], "tưới nước"],
  "69b": [`Morning: view out of a truck windshield onto a shady red road under a green leaf roof, golden sun spots; two hands on the steering wheel.` + HANDS, [], "Sáng ra"],
  "72b": [`Cartoon balance scale: on the left pan a gigantic heap of small toy trucks pulls it all the way down, on the right pan only a small heap; a hand with a pencil beside it.` + HANDS, [], "con số"],
  "75b": [`Inside a dark cave, medium view from the front: ONE single row of EXACTLY EIGHT people and nobody else, ${VOL}; from left to right: woman, man, woman, man, woman, man, woman, man. All eight sit side by side with their backs against the rock wall, calm and worried, looking toward a pale light from the side. No second row, no other people in the background. One small lamp on the ground in front.`, [], "Bốn nam"],
  "76b": [`${ROCK}, dust settles slowly in grey light, silence; a single shovel lies on the road before it.` + NOBODY, [], "bịt kín"],
  "77b": [`A tracked olive-green towing tractor pulls with a tight steel cable at ${ROCK}, black exhaust smoke, the tracks spin in the mud, the rock does not move; ${SOL} push with all their strength.`, [], "Đồng đội"],
  "79b": [`A line of ${SOL} with leaves on their backpacks stops at ${ROCK}; the first one kneels and tilts his plain metal water flask over a small funnel of a thin tube in the crack, the others wait silently with their flasks in their hands.`, [], "Lính hành quân"],
  "80b": [`Night: ${ROCK} alone in the moonlight, the small oil lamp before it has just gone out, a thin thread of smoke rises.` + NOBODY, [], "Rồi hang"],
  "82b": [`Forest in early 1975: an officer gives a hand saw to a surprised engineer soldier; behind him a bulldozer stands covered under branches, unused.`, [], "chỉ bằng"],
  "87b": [`Saigon, noon on 30 April 1975: the wide white Independence Palace with its modern facade under a blue sky; on the roof flies exactly one flag: upper half red, lower half light blue, one yellow five-pointed star in the middle; olive-green tanks on the lawn.`, [], "Chưa đầy", FLAG],
  "89b": [`A single simple white gravestone without writing beside a mountain road today, a pair of old black rubber sandals and a small bunch of green leaves before it, evening sun.` + NOBODY, [], "Tính ra", TODAY],
  "91b": [`A wooden bench before an old village house in the evening: an elderly Vietnamese man of 65, short grey hair, clean-shaven, white shirt, sits alone and looks down the empty lane, a second place on the bench beside him is free.`, [], "Em trai", TODAY],
  "97b": [`Vietnam today: a cheerful truck driver in a blue shirt sings loudly at the wheel with the window open, bright daylight, green mountains outside.`, [], "Chẳng còn", TODAY],
};
const HF = { 23: "vong-trai-dat", 35: "duong-ong", 70: "so-130-400", 88: "mang-duong" }; // cảnh n -> hyperframes/<tên>.mp4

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
  text = text.replace(/\s*⚠.*$/, "").trim();
  for (const k of chars) if (!characters[k]) throw new Error("nhân vật " + k);
  const s = { narration: text, image };
  if (title) s.title = title;
  if (chars.length) s.characters = chars;
  if (!HF[n]) jobs.push(job(pad(n), image + (title ? TOP : ""), chars, end));
  for (const c of ["b", "c"]) { const e = EXTRA[n + c]; if (!e) continue;
    const at = text.indexOf(e[2]); if (at < 1) throw new Error(`${n + c}: không thấy "${e[2]}"`);
    jobs.push(job(pad(n) + c, e[0] + (title ? TOP : ""), e[1], e[3])); (s.shots ||= []).push({ image: pad(n) + c, at: +(at / text.length).toFixed(3) }); }
  return s;
});
for (const n of [1, 60, 89]) scenes[n - 1].titleSize = 92;

// camera accents (src/camera.py): punch, whip, shake, black
const Z = (x, y, z, t = 0) => ({ t, x, y, z });
const PUNCH = (x, y, z, shake) => ({ path: [Z(0.5, 0.5, 1), Z(x, y, z, 0.45), Z(x, y, z * 1.03, 1)], ease: "out", ...(shake ? { shake: { at: shake, dur: 0.4, amp: 0.006 } } : {}) });
const WHIP = (dir) => ({ whip: { dir, dur: 0.3 }, path: [Z(0.5, 0.5, 1.07), Z(0.5, 0.5, 1, 1)] });
const BLACK = (s) => ({ black: s, path: [Z(0.5, 0.5, 1), Z(0.5, 0.5, 1.06, 1)] });
const SHAKE = { path: [Z(0.5, 0.5, 1.05), Z(0.5, 0.5, 1, 1)], shake: { at: 0.2, dur: 0.5, amp: 0.01 } };
const TILT_DOWN = { path: [Z(0.5, 0.3, 1.25), Z(0.5, 0.7, 1.25, 1)], ease: "inout" };

const CAMERA = {
  9: PUNCH(0.5, 0.5, 1.2), 11: WHIP("left"), 18: PUNCH(0.5, 0.45, 1.3), 24: WHIP("right"), 27: SHAKE, 39: SHAKE, 42: PUNCH(0.5, 0.45, 1.35), 47: PUNCH(0.5, 0.45, 1.3),
  56: WHIP("left"), 60: PUNCH(0.5, 0.6, 1.3), 67: PUNCH(0.5, 0.6, 1.3), 73: BLACK(0.4), 76: SHAKE, 82: BLACK(0.4), 86: SHAKE, 92: BLACK(0.4), 96: PUNCH(0.5, 0.6, 1.25),
  98: { path: [Z(0.5, 0.55, 1.16), Z(0.5, 0.5, 1, 1)], ease: "inout" }, // chưa có clip Omni: lùi máy chậm, hé dần tấm bia
 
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

const SLUG = "duong-truong-son";
const project = {
  title: "Đường Trường Sơn", series: "Tập lẻ", preset: "cartoon-flat", format: "9:16", imageProvider: "manual",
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
