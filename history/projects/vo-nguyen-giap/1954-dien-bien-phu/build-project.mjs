// usage: node build-project.mjs  -> project.json (narration + titles from kich-ban.md, image prompts below)
//        and flow-jobs.json (one Flow job per scene: refs to attach + full prompt).
// Series Võ Nguyên Giáp, tập 3 (Điện Biên Phủ, 1–5/1954). Scene k = k-th numbered line of kich-ban.md (100 scenes).
// Kịch bản còn là BẢN NHÁP và CHƯA CÓ GIỌNG: project.json vẫn được ghi (engine "tts":"manual" đọc audio/sNNN.mp3 lúc render,
// không cần thời lượng ở đây). Khi có tts-ngat-nhip.txt thì số dòng phải khớp. Câu 100 (câu chào 3 phương án) tạm đọc A.
// Style 2026-11-18: every image attaches ref-style-2.jpg + approved character sheets (uploaded as ref-<key>.jpg).
// Sheets (characters/make-jobs.mjs): giap-1954 (face from ep. 2 giap-1950.jpg), vi-quoc-thanh, to-vinh-dien, piroth, de-castries.
// Bác: dùng thẳng sheet tập 2 characters/bac-1950.jpg (s018, s039, s096).
// Đồ vật xuyên suốt: NẮM NGẢI CỨU (s007, s008, s038, s040, s042, s047, s048 → s098). Ẩn dụ bó đũa: s046 → s085.
import fs from "node:fs";
import { fileURLToPath } from "node:url";
const DIR = fileURLToPath(new URL(".", import.meta.url));

const characters = {
  "giap-1954": { name: "Võ Nguyên Giáp 1954 (Tổng tư lệnh, Điện Biên Phủ)", look: "Vietnamese man in his early forties, wavy black hair parted to the side, plain faded khaki army jacket with four pockets and no insignia, khaki trousers, bare head" },
  "bac-1950": { name: "Hồ Chí Minh (sheet tập 2)", look: "very thin Vietnamese man about 60, thin grey goatee and thin mustache, short grey hair, faded olive-khaki short jacket, brown trousers" },
  "vi-quoc-thanh": { name: "Vi Quốc Thanh (trưởng đoàn cố vấn Trung Quốc)", look: "slim man in his early forties, round calm face, short black hair combed back, plain khaki jacket with no insignia, soft khaki cloth cap with no badge" },
  "to-vinh-dien": { name: "Tô Vĩnh Diện", look: "young Vietnamese gun crew leader, oval face, thick straight eyebrows, faded khaki uniform with rolled sleeves, woven bamboo helmet with leaf net, rubber sandals" },
  "piroth": { name: "Pi-rốt (Charles Piroth)", look: "heavy-set French artillery colonel, round fleshy face, dark beret, khaki shirt, LEFT sleeve empty and pinned up (one arm only)" },
  "de-castries": { name: "Đờ Cát-xtơ-ri (Christian de Castries)", look: "tall lean French cavalry officer, long narrow face, hooked nose, red side cap, red scarf, khaki uniform" },
};
const REVERED = ["giap-1954", "bac-1950", "to-vinh-dien"];

const STYLE = "Create a NEW image. Use the first attached cartoon image ONLY as the art-style reference: copy ONLY its drawing style, NEVER its content: do not copy any people, children, buildings, gates, trees or pink blossoms from it. Drawing style: a simple TV-cartoon look, big heads, simplified bodies, round white eyes with black dot pupils, bold simple eyebrows, simple line nose, simple mouth, very flat solid colours, thick uniform black outlines, no shading, no gradients, no texture, bright even light. Colours vivid and eye-catching like a bright TV cartoon (blue sky with white clouds for day scenes, fresh green mountains and jungle, red-brown earth, rich warm wood and bamboo browns, olive green, khaki, orange accents, pure black), strong clean contrast, no pale or washed-out areas. Night and sad scenes stay flat too: flat navy sky, flat yellow lamp light, flat white moonlight; explosions are flat orange and yellow shapes. ";
const CAST = "The other attached images are APPROVED character sheets: draw those characters with EXACTLY the same face, hair and clothes as in their sheets (do not copy the sheet layout or the beige background). ";
const RESPECT = " Revered Vietnamese figures (the man with wavy hair parted to the side, the thin old man with the grey goatee, the gun crew leader with the oval face and thick eyebrows): draw their faces clearly and recognisably like their sheets, calm and dignified, mouth closed unless speaking, no sweat drops, no silly or comic faces.";
const END = " Characters large in the frame (about 60% of the frame height) unless the shot is a wide view; frame full edge to edge with period details, three depth layers. Every person has EXACTLY two arms and two hands (except the French colonel with the empty pinned-up left sleeve, who has only his right arm). Historically accurate for Dien Bien Phu, north-west Vietnam, in 1954: no modern objects, no AK-47 rifles, no modern tanks or jets. No flags at all, EXCEPT the Vietnamese red flag with one yellow five-pointed star when the prompt asks for it; never draw a French flag. No badges, no insignia, no rank stars, no red cross symbols. No blood, no wounds, no gore, no dead bodies. NO pink or white blossoms anywhere: no cherry trees, no peach trees, no flowering trees, no falling petals. No text, no letters, no numbers, no captions, no watermark anywhere; any sign, board, paper, telegram, calendar, clock face, book page or map is BLANK or shows ONLY plain wavy grey lines, never letters, never digits, never fake words. Generate exactly 1 image, vertical 9:16.";
const TOP = " Keep the top quarter of the frame simple (sky, plain wall, mist or darkness), room for a big title.";
const NOBAC = " No old man with a grey goatee in this scene (President Ho Chi Minh is NOT here); the Vietnamese officers are all young or middle-aged.";
const NOBODY = " Nobody in the scene: no people, no figures, no faces.";
const HANDS = " Only hands visible, no faces.";
// people, places, weapons (constants so every scene matches)
const VN = "Vietnamese People's Army soldiers of 1954: faded khaki-olive cotton uniforms without insignia, round woven bamboo helmets covered with olive cloth and a net of green leaf camouflage, rubber-tyre sandals, cloth ammunition belts, old bolt-action rifles and a few old submachine guns";
const DANCONG = "Vietnamese civilian porters of 1954: indigo or brown peasant clothes, conical hats or indigo head scarves, carrying rice in bamboo baskets on shoulder poles and pushing heavily loaded bicycles (a long bamboo pole tied to the handlebar for steering, rice sacks hanging on both sides of the frame)";
const FR = "French Union soldiers at Dien Bien Phu in 1954: paratroopers in green-and-brown camouflage smocks with berets or round steel helmets, Foreign Legionnaires in khaki with round steel helmets, rifles; no flags, no badges";
const DBP = "the Dien Bien Phu valley in 1954: a wide flat green basin of rice fields with a river winding through it, a long straight airstrip of steel plates in the middle, many low round hills dotted with French sandbag bunkers, zigzag trenches and rings of barbed wire, ringed on every side by high steep green jungle mountains";
const GUN = "a 105 mm howitzer of the 1950s (dark olive-green, long barrel, a flat gun shield, two big rubber wheels, two long split trail legs)";
const AA = "a 37 mm anti-aircraft gun of the 1950s (olive-green, long thin barrel, small shield, four rubber wheels on a low carriage, a long towing bar)";
const HUT = "a small hidden Vietnamese headquarters hut in the jungle: woven bamboo walls, a leaf roof, a bamboo table covered with a big hand-drawn map (only lines, no letters), a black field telephone, an oil lamp, a low bamboo bed";
const BUNKER = "a French command bunker at Dien Bien Phu: walls of sandbags and logs, a low ceiling of steel plates, maps pinned on the wall (only lines), radio sets, field telephones, a bare light bulb";
const MAP = "a flat cartoon map of the Dien Bien Phu basin (plain light-green valley floor, mountains drawn as little dark-green peaks all around, a blue river line through the middle, a straight grey airstrip line), no letters, no numbers";
const WORM = "a small bunch of fresh green wormwood (mugwort) leaves tied against his forehead with a thin strip of white cloth";
const GIAP = "the man with wavy hair parted to the side";
const VI = "the Chinese adviser with a round calm face and a soft khaki cloth cap";
const PIR = "the heavy-set French colonel with a round face, a dark beret and an empty pinned-up left sleeve";
const DC = "the tall lean French officer with a long narrow face, a red side cap and a red scarf";
const DIEN = "the gun crew leader with an oval face and thick straight eyebrows";
const BAC = "the thin old man with the grey goatee (no helmet, no walking stick)";

// [image prompt, characters[]] in script order (100 scenes)
const S = [
  // ── Hook
  /* 1 */ [`Wide view, January 1954: on an open jungle hillside high above the Dien Bien Phu valley, ${GUN} stands in an open firing pit on the bare slope, barrel pointing down at the valley, ${VN} crouching beside it; far below, ${DBP}.` + TOP, []],
  /* 2 */ [`Dozens of ${VN} haul ${GUN} up a very steep jungle mountain slope with long thick ropes over their shoulders, leaning far forward, feet digging into red mud, one soldier pushing a wooden wedge behind a wheel; a high ridge and a deep drop behind.`, []],
  /* 3 */ [`Insert close-up: an old round alarm clock standing on a hand-drawn map on a bamboo table, its hands pointing at five o'clock (clock face with only small tick marks, no digits); oil lamp beside it, afternoon light through bamboo slats.` + NOBODY + TOP, []],
  /* 4 */ [`Inside ${HUT}: several Vietnamese officers in khaki around the map table, eager confident faces; thick red pencil arrows drawn on the map from every side straight into the middle of the valley; one officer bangs his fist on the table.` + TOP, []],
  /* 5 */ [`Across the valley, at a French artillery position with ${GUN} in an open round sandbag pit: ${PIR} raises three fingers of his right hand, very confident smile, telling two French officers who laugh; ${FR} behind.`, ["piroth"]],
  /* 6 */ [`Night inside ${HUT}: ${GIAP} sits awake on the edge of the low bamboo bed, eyes wide open, staring at the small flame of the oil lamp; flat navy darkness outside the door.`, ["giap-1954"]],
  /* 7 */ [`Close-up face filling half the frame: ${GIAP}, with ${WORM}; tired eyes but a firm calm look; early morning light through the bamboo wall.` + TOP, ["giap-1954"]],
  /* 8 */ [`Inside ${HUT}: ${GIAP}, with ${WORM}, holds the black field telephone receiver to his ear with one hand, the other hand flat on the map, stern decisive face.`, ["giap-1954"]],
  /* 9 */ [`Insert close-up, flat navy night: a single old round hand grenade lying on a small wooden table in a dark French bunker, beside a dark beret and an oil lamp with a small yellow flame; sandbag wall behind.` + NOBODY, []],
  /* 10 */ [`Split picture, two halves: top half, ${GUN} on an open hillside aiming down at the valley full of French bunkers; bottom half, the same howitzer being pulled backwards up the slope with ropes by tiny soldiers, away from the valley.` + TOP, []],
  /* 11 */ [`${GIAP} stands at the edge of a jungle ridge on a spring morning, looking out over the misty Dien Bien Phu valley far below, endless green mountains around, wind in his hair.`, ["giap-1954"]],
  // ── Hồi 1 – Cái bẫy giữa lòng chảo
  /* 12 */ [`November 1953: the blue sky over a green valley full of white parachutes, dropped from a line of twin-engine C-47 Dakota transport planes (rounded nose, propellers); French paratroopers in camouflage smocks landing in the rice fields.` + TOP, []],
  /* 13 */ [`High wide view of ${DBP}, seen from a mountain top, a flat green bowl surrounded on all four sides by high mountains, clouds on the peaks.` + NOBODY, []],
  /* 14 */ [`${MAP}, seen at an angle like a board game: dozens of small grey bunker icons on the hills, grouped in a big cluster around the airstrip in the middle, a smaller cluster to the north and a separate one far to the south; tiny tank icons and plane icons on the airstrip.` + NOBODY + TOP, []],
  /* 15 */ [`Visual metaphor: the whole Dien Bien Phu valley shaped like a huge open steel animal trap, its jaws lined with sandbag bunkers and barbed wire, the airstrip as the trigger plate in the middle, waiting; green mountains around.` + NOBODY, []],
  /* 16 */ [`Inside ${BUNKER}: smug French officers in khaki laugh over a map; one points at the mountains drawn around the valley and shakes his head; above them a thought bubble shows a tiny cannon stuck at the foot of a giant steep mountain.`, []],
  /* 17 */ [`Insert close-up: a hand pushes a small pin with a tiny red flag with one yellow star into the middle of a valley on a hand-drawn map (only lines, no letters); lamp light.` + HANDS, []],
  /* 18 */ [`A simple bamboo house in the Viet Bac forest, warm lamp light: ${BAC} holds the hand of ${GIAP} with both hands and looks at him earnestly, giving advice; ${GIAP} listens respectfully, standing straight.` + TOP, ["bac-1950", "giap-1954"]],
  /* 19 */ [`January 1954, a misty mountain trail: ${GIAP} and ${VI} walk side by side toward the front, a few Vietnamese bodyguards and two pack horses behind them, steep green mountains.`, ["giap-1954", "vi-quoc-thanh"]],
  // ── Hồi 2 – Đánh nhanh, thắng nhanh
  /* 20 */ [`A busy jungle front base: ${VN} stacking ammunition boxes, bamboo scaling ladders and bundles of explosives, everyone hurrying in one direction, eager faces.`, []],
  /* 21 */ [`${MAP}: many thick red arrows rush in from every side at the same time into the middle of the valley; along the bottom edge a row of three small moon icons and two small sun icons.` + NOBODY, []],
  /* 22 */ [`Newly arrived ${FR} digging hastily beside the airstrip: half-built bunkers, tents, unopened crates, coils of barbed wire still rolled up; they look tired and unsettled.`, []],
  /* 23 */ [`Inside ${HUT}: a young Vietnamese officer leans over the map, fists clenched, eager impatient face, wanting to attack right now; two others nod along.`, []],
  /* 24 */ [`A large meeting hut with a bamboo frame and leaf roof in the jungle: rows of Vietnamese officers sit on log benches; ${GIAP} stands in front beside a big hand-drawn map on a bamboo board (only lines), presenting the plan.` + TOP, ["giap-1954"]],
  /* 25 */ [`Late afternoon on a high mountain pass: a long line of ${VN} pull ${GUN} with ropes up a zigzag track to the top of the pass; at the top, a COMPLETELY BLANK wooden board on a post; clouds below the pass.` + TOP, []],
  /* 26 */ [`Medium shot, night in flat navy darkness with flat yellow torch light: ${VN} shoulder a thick rope inch by inch, sandals slipping in mud; one soldier pushes a big wheel with his shoulder, another slides a wooden wedge behind it.`, []],
  /* 27 */ [`${GUN} sits in an open, shallow firing pit on a bare hillside, barrel pointing straight down at the valley below; gunners lay a few branches on it; the whole slope is open and exposed.`, []],
  /* 28 */ [`Dusk: gunners sit quietly beside the howitzer on the open slope; one looks at a pocket watch, others hold their breath, tense faces; the valley below with tiny lights.`, []],
  // ── Hồi 3 – Mười một ngày
  /* 29 */ [`A rocky observation post among jungle leaves: ${GIAP} looks through big binoculars down at the valley, frowning, worried.`, ["giap-1954"]],
  /* 30 */ [`Inside ${HUT}: ${GIAP} counts on the fingers of one hand, thoughtful, worried; on the bamboo post beside him eleven short charcoal tally marks.`, ["giap-1954"]],
  /* 31 */ [`A stream of C-47 Dakota transport planes landing one after another on the steel-plate airstrip in the valley, long lines of ${FR} marching out of them carrying crates, more planes in the sky.` + TOP, []],
  /* 32 */ [`Split picture, two halves of the same low hill in the valley: left half, a few tents in an open field; right half, the hill now covered with sandbag bunkers, deep zigzag trenches and many rings of barbed wire.` + NOBODY, []],
  /* 33 */ [`A small single-engine high-wing French observation plane flies low over the open hillside where ${GUN} sits uncovered in its shallow pit; the pilot leans out, looking down and pointing at it.`, []],
  /* 34 */ [`Young ${VN} in a jungle clearing stare at a big model of French bunkers, trenches and barbed wire built of earth and sticks, worried faces; beyond the trees, a wide open sunny valley floor with no cover.`, []],
  /* 35 */ [`Inside ${HUT}: a radio operator hands a small message slip (only wavy lines) to two officers; their eyebrows shoot up in surprise.`, []],
  /* 36 */ [`Night inside ${HUT}, flat navy darkness, one flat yellow oil lamp: ${GIAP} sits on the edge of the bed, one hand pressed to his forehead, eyes shut in pain, sleepless.` + TOP, ["giap-1954"]],
  /* 37 */ [`Night inside ${HUT}: a young Vietnamese army medic in khaki opens his cloth medicine bag and finds it almost empty, worried face; ${GIAP} sits on the bed holding his head.`, ["giap-1954"]],
  /* 38 */ [`Close-up: the medic's two hands tie ${WORM.replace("his forehead", "the forehead of " + GIAP)}; ${GIAP} has his eyes closed, calm; lamp light.`, ["giap-1954"]],
  /* 39 */ [`Night inside ${HUT}: ${GIAP}, with ${WORM}, sits looking at the map; above his head a big cloud thought bubble shows the face of ${BAC}, speaking earnestly.`, ["giap-1954", "bac-1950"]],
  // ── Hồi 4 – Quyết định khó nhất
  /* 40 */ [`Morning at the door of ${HUT}: ${VI} steps in and stops, looking with surprise at ${GIAP}, who sits at the map table with ${WORM}.` + TOP, ["vi-quoc-thanh", "giap-1954"]],
  /* 41 */ [`Medium shot inside ${HUT}: ${VI} sits across the map table, one open hand toward the map, asking a serious question.`, ["vi-quoc-thanh"]],
  /* 42 */ [`Close-up: ${GIAP}, with ${WORM}, answers gravely, one finger tapping the cluster of French bunkers on the map.`, ["giap-1954"]],
  /* 43 */ [`Close-up inside ${HUT}: ${VI} nods slowly, one hand resting flat on the table, agreeing.`, ["vi-quoc-thanh"]],
  /* 44 */ [`Inside ${HUT}: ${GIAP} stands at the head of the map table, determined; the seated Vietnamese officers of the front committee listen with serious faces.`, ["giap-1954"]],
  /* 45 */ [`Visual metaphor: a column of ${VN} crossing a wide jungle river step by step on big solid stepping stones; the first soldier tests the next stone with one foot before stepping.` + TOP, []],
  /* 46 */ [`Insert close-up: two hands strain to break a thick bundle of bamboo chopsticks tied with red string, it does not bend; on the table beside it a single chopstick snapped cleanly in two.` + HANDS + TOP, []],
  /* 47 */ [`Inside ${HUT}: ${GIAP}, with ${WORM}, lifts the receiver of the black field telephone, his other hand on the crank.`, ["giap-1954"]],
  /* 48 */ [`Close-up face filling half the frame: ${GIAP}, with ${WORM}, speaks firmly into the telephone receiver, hard determined eyes.`, ["giap-1954"]],
  /* 49 */ [`A dugout on the mountainside: a Vietnamese artillery political commissar (a man with a long face and short black hair, khaki uniform, no helmet) stands straight holding a field telephone receiver to his ear, firm answer; a howitzer behind him on the slope.`, []],
  /* 50 */ [`Many years later: ${GIAP}, now older with grey wavy hair, in a plain jacket, writes his memoirs at a wooden desk piled with books, pausing, thoughtful.`, ["giap-1954"]],
  // ── Hồi 5 – Kéo ra
  /* 51 */ [`At a gun position on the open slope, ${VN} freeze in shock: eyes wide, mouths open, one lets his rice bowl slip from his hand.`, []],
  /* 52 */ [`Gunners pull the camouflage branches off ${GUN} and tie ropes to its trail to drag it backwards up the slope, away from the valley; disappointed faces.`, []],
  /* 53 */ [`Two Vietnamese soldiers on a jungle path: a young squad leader asks with both hands open, puzzled; a staff officer with a map case answers firmly, one finger raised.`, []],
  /* 54 */ [`Night, flat navy darkness, flat yellow torches: exhausted ${VN} haul ${GUN} up a very steep muddy slope with ropes, some slipping to one knee, sweat drops.`, []],
  /* 55 */ [`A steep mountain track on the edge of a cliff: ${AA} rolls backwards downhill out of control, broken ropes flying, toward the edge of a deep drop; soldiers shout; ${DIEN} runs toward it.` + TOP, ["to-vinh-dien"]],
  /* 56 */ [`Close-up: ${DIEN} pushes the towing bar of the rolling anti-aircraft gun sideways toward the rock wall with both arms, face set and determined.`, ["to-vinh-dien"]],
  /* 57 */ [`The anti-aircraft gun has stopped, wedged against the rock wall at the very edge of the drop; on the ground beside its wheel lies one woven bamboo helmet with leaves and a broken rope; far up the track, comrades running down.` + NOBODY.replace("no people, no figures, no faces", "only small distant comrades far up the track, nobody near the gun"), []],
  /* 58 */ [`Night, flat white moonlight: close-up of a young Vietnamese soldier kneeling, tears in his eyes, holding a woven bamboo helmet with leaves to his chest, looking back at the anti-aircraft gun standing intact behind him.`, []],
  /* 59 */ [`Dawn on the mountain track: the same anti-aircraft gun, intact and clean, ropes neatly tied; a few ${VN} stand around it with heads bowed in silence; green ferns, mist in the valley.`, []],
  /* 60 */ [`A jungle assembly area at Tet: the last howitzer rolls in, tired soldiers cheer; square green leaf-wrapped rice cakes on a bamboo table, a COMPLETELY BLANK red paper strip hanging on a bamboo post; green leaves, mist.` + TOP, []],
  // ── Hồi 6 – Làm lại từ đầu
  /* 61 */ [`A Vietnamese soldier rolls up his sleeves and picks up a hoe with a determined smile; behind him many ${VN} start digging and cutting bamboo.`, []],
  /* 62 */ [`High wide view: several new narrow dirt roads cut in zigzags through the mountain jungle, trees felled along them, tiny soldiers and porters widening them with hoes.`, []],
  /* 63 */ [`Cutaway cross-section of a mountainside: ${GUN} sits deep inside a tunnel shelter dug into the hill, walls braced with logs, only the tip of its barrel at a small opening hidden with leaves; gunners inside around it.`, []],
  /* 64 */ [`An open hillside with fake guns made of bamboo tubes and logs painted dark green; a French fighter plane dives and drops bombs on them, flat orange bursts; nearby, the real guns are hidden inside the hill, only leaves visible.`, []],
  /* 65 */ [`A jungle road crowded with ${DANCONG}; in the foreground a porter pushes a bicycle loaded with so many rice sacks that the load is taller than him, steering with the long bamboo pole.` + TOP, []],
  /* 66 */ [`In a forest of very tall trees: a small bamboo hut half hidden under the trees and leaves (the Muong Phang headquarters); ${GIAP} stands at its door; by the path a COMPLETELY BLANK small wooden board on a post.`, ["giap-1954"]],
  /* 67 */ [`Cutaway cross-section of a forested hill: a long narrow tunnel runs straight through it from a small bamboo hut on the left to another small hut on the right; a Vietnamese officer walks through the tunnel with an oil lamp.`, []],
  /* 68 */ [`High view of the valley floor: zigzag trenches spread across the rice fields like roots, creeping toward the French bunker hills; tiny ${VN} dig at the tips of the trenches.`, []],
  /* 69 */ [`A French soldier on top of a sandbag bunker looks through binoculars up at the mountains, puzzled; the mountains look empty and silent, only green jungle and mist.`, []],
  // ── Hồi 7 – Ba phát
  /* 70 */ [`Dusk, seen from behind the gun crew (backs only): ${GUN} fires from a tunnel opening high on the mountainside, a flat orange muzzle flash, toward a low hill of French bunkers in front of them down in the valley.` + TOP, []],
  /* 71 */ [`Wide view at dusk: along the mountain ridges around the valley, many small flat orange flashes and smoke puffs from hidden openings in the jungle; the valley below.` + NOBODY, []],
  /* 72 */ [`French gunners in an open round sandbag pit in the valley fire their howitzer blindly up at the mountains; an officer with binoculars turns around, confused, a question mark above his head.`, []],
  /* 73 */ [`Night: ${VN} seen from the back charge up a low hill toward French sandbag bunkers in front of them, smoke and flat orange flashes; at the top one soldier raises the red flag with one yellow star.`, []],
  /* 74 */ [`Medium shot in ${BUNKER}: ${PIR} stands with his right hand on his belt, proud and confident.` + TOP, ["piroth"]],
  /* 75 */ [`Inside ${BUNKER}, dust falling from the ceiling: ${PIR} sits worried, shoulders hunched; above his head a cloud thought bubble shows his earlier confident self raising three fingers.`, ["piroth"]],
  /* 76 */ [`Night in a French trench: ${PIR} bows his head in front of a French officer, his right hand on the officer's arm, apologising; other officers stand silent.`, ["piroth"]],
  /* 77 */ [`A small dark French bunker room at night, flat navy darkness: an empty camp bed, on the little table a pistol left lying there and a dark beret; the oil lamp has just gone out, one thin curl of smoke.` + NOBODY, []],
  /* 78 */ [`Inside ${BUNKER}: a French officer presses a finger to his lips, another closes a heavy door, a radio operator lowers his headphones; nervous secretive faces.`, []],
  /* 79 */ [`Split picture, two halves: left half, ${GUN} on an open bare slope, easy to see; right half, the same howitzer hidden deep inside a tunnel in the mountain, only leaves at the opening.` + NOBODY, []],
  /* 80 */ [`A grey dreamlike thought-cloud picture with a wavy cloud border: Vietnamese howitzers on open bare slopes with flat orange shell bursts and dust around them, seen from far away.` + NOBODY, []],
  // ── Hồi 8 – Siết dần
  /* 81 */ [`Visual metaphor, high view: the Vietnamese trenches drawn as a thick rope looping around the valley and tightening, pulling the French bunker hills closer together.` + NOBODY, []],
  /* 82 */ [`A low round hill churned with shell craters, a French concrete and sandbag bunker on top; in the foreground, ${VN} in a deep trench at its foot, seen from the back, facing the hill; a COMPLETELY BLANK small wooden board stuck in the trench edge.` + TOP, []],
  /* 83 */ [`Cutaway cross-section of the hill: Vietnamese soldiers inside a narrow tunnel dug under it pass heavy sacks of explosives hand to hand toward a chamber under the French bunker on top; oil lamp light.`, []],
  /* 84 */ [`Night, flat navy sky: the hill bursts into a huge flat orange and yellow explosion cloud, seen from distant trenches; ${VN} in the foreground seen from the back.` + TOP, []],
  /* 85 */ [`${MAP} with a bundle of chopsticks standing on it, now reduced to only two or three chopsticks; many broken chopsticks lie around on the map.` + NOBODY, []],
  // ── Hồi 9 – Ngày 7 tháng 5
  /* 86 */ [`Split picture, two halves: top, an office in Hanoi, a very tall big-built French general with a broad face (beige uniform, kepi with a plain gold band) speaks sternly into a radio handset; bottom, ${DC} in ${BUNKER}, holding a handset, tired, dust on his shoulders.` + TOP, ["de-castries"]],
  /* 87 */ [`A small parachute drifts down from a C-47 plane carrying a little wooden box with a green champagne bottle poking out; it lands in a Vietnamese trench, ${VN} look up and at it in surprise.`, []],
  /* 88 */ [`Inside ${BUNKER}: ${DC} throws papers into a small fire in a metal bin; in the doorway, the backs of ${VN} bursting in with rifles.`, ["de-castries"]],
  /* 89 */ [`Inside ${BUNKER}, side view: a young Vietnamese company commander in a woven bamboo helmet points his rifle and shouts; ${DC} raises both hands to shoulder height.`, ["de-castries"]],
  /* 90 */ [`Bright afternoon: ${VN} on the earth-and-steel roof of the French command bunker wave a big red flag with one yellow star, with a wide empty red band above the star; cheering soldiers around.` + TOP, []],
  /* 91 */ [`Wide view of the valley at sunset: smoke rising from wrecked bunkers, broken planes on the airstrip, long lines of French prisoners walking with hands up, small red flags with one yellow star on every hill.` + TOP, []],
  /* 92 */ [`A grand European conference hall (Geneva, 1954): a long table with green cloth, delegates in dark suits, microphones, tall windows, a crystal chandelier; a COMPLETELY BLANK name plate in front.`, []],
  // ── Kết
  /* 93 */ [`${GIAP} stands on the hillside beside ${GUN}, looking down at the valley, thoughtful.`, ["giap-1954"]],
  /* 94 */ [`Visual metaphor: a big old balance scale; on one pan a pile of French bunkers that keeps growing; on the other pan a few small Vietnamese soldiers and one howitzer on an open slope, lifted high.` + NOBODY.replace("no people, no figures, no faces", "only tiny toy-like figures, no big faces"), []],
  /* 95 */ [`In the foreground a raised right hand in a khaki sleeve showing three fingers; behind it, the mountain where a howitzer barrel peeks out of a hidden tunnel opening and fires a flat orange flash.` + HANDS, []],
  /* 96 */ [`Warm lamp light in a simple bamboo house: ${BAC} rests one hand on the shoulder of ${GIAP}, both looking at a map on the table, calm.`, ["bac-1950", "giap-1954"]],
  /* 97 */ [`Insert close-up: a tear-off wall calendar on a bamboo post (pages COMPLETELY BLANK), a thick pile of torn pages on the floor below; one hand calmly tears off one more page.` + HANDS + TOP, []],
  /* 98 */ [`Still life in ${HUT}, morning light: on the bamboo table beside the map and the oil lamp, a small dried bunch of wormwood leaves with its white cloth strip; through the open door, the valley far away with a tiny red flag with one yellow star.` + NOBODY, []],
  /* 99 */ [`1975: ${GIAP}, now older with grey wavy hair, sits at a desk writing a telegram with a pen (paper COMPLETELY BLANK), urgent focused face; a big map on the wall behind.` + TOP, ["giap-1954"]],
  /* 100 */ [`Dawn: a long road winding south through jungle mountains, a long column of olive-green army trucks with headlights on disappearing into the mist; mysterious, quiet.` + NOBODY.replace("no people, no figures, no faces", "no visible faces"), []],
];

// ── read script lines in order
const lines = [];
for (const l of fs.readFileSync(DIR + "kich-ban.md", "utf8").split(/\r?\n/)) {
  const m = l.match(/^(\d+)\.\s+(.*)$/);
  if (m && Number(m[1]) <= S.length) lines.push(m[2]);
}
if (lines.length !== S.length) throw new Error(`kịch bản ${lines.length} câu, prompt ${S.length}`);
const TTS = DIR + "tts-ngat-nhip.txt";
if (fs.existsSync(TTS)) {
  const tts = fs.readFileSync(TTS, "utf8").trim().split(/\r?\n/);
  if (tts.length !== S.length) throw new Error(`tts ${tts.length} dòng`);
} else console.warn("CHƯA CÓ tts-ngat-nhip.txt / audio: project.json ghi theo bản nháp, ảnh vẫn tạo được.");

const job = (id, [image, chars]) => ({ id, refs: ["ref-style-2.jpg", ...chars.map((k) => `ref-${k}.jpg`)], prompt: STYLE + (chars.length ? CAST : "") + image + (chars.some((c) => REVERED.includes(c)) ? RESPECT : "") + (chars.includes("bac-1950") ? "" : NOBAC) + END });
const jobs = [];
const scenes = lines.map((text, i) => {
  let title;
  const m = text.match(/`\[([^\]]+)\]`\s*/);
  if (m) { title = m[1].replace(/\s*\|\s*/g, "\\N"); text = text.replace(m[0], ""); }
  text = text.replace(/\s*⚠.*$/, ""); // ghi chú kiểm nguồn, không đọc
  const opt = text.match(/A\.\s*"([^"]+)"/); // câu chào nhiều phương án: tạm đọc A
  if (opt && /\*\(câu chào/.test(text)) text = opt[1];
  const narration = text.replace(/\*\([^)]*\)\*/g, "").trim();
  const [image, chars] = S[i];
  const s = { narration, image };
  if (title) s.title = title;
  if (chars.length) s.characters = chars;
  jobs.push(job("s" + String(i + 1).padStart(3, "0"), S[i]));
  return s;
});
for (const n of [1, 10, 18, 31, 45, 90]) scenes[n - 1].titleSize = 92;

// camera accents (src/camera.py)
const Z = (x, y, z, t = 0) => ({ t, x, y, z });
const PUNCH = (x, y, z, shake) => ({ path: [Z(0.5, 0.5, 1), Z(x, y, z, 0.45), Z(x, y, z * 1.03, 1)], ease: "out", ...(shake ? { shake: { at: shake, dur: 0.4, amp: 0.006 } } : {}) });
const WHIP = (dir) => ({ whip: { dir, dur: 0.3 }, path: [Z(0.5, 0.5, 1.07), Z(0.5, 0.5, 1, 1)] });
const BLACK = (s) => ({ black: s, path: [Z(0.5, 0.5, 1), Z(0.5, 0.5, 1.06, 1)] });
const SHAKE = { path: [Z(0.5, 0.5, 1.05), Z(0.5, 0.5, 1, 1)], shake: { at: 0.2, dur: 0.5, amp: 0.01 } };
const CAMERA = {
  7: PUNCH(0.5, 0.38, 1.35), 9: PUNCH(0.5, 0.55, 1.35), 12: WHIP("right"), 48: PUNCH(0.5, 0.45, 1.3), 51: SHAKE,
  70: WHIP("right"), 77: BLACK(0.4), 84: SHAKE, 86: WHIP("left"), 98: PUNCH(0.45, 0.6, 1.3),
};
// AI clips: lô 1 (2026-12-04) s001 Veo 3.1 Lite 8 s + s004 s006 s007 s009 Omni (videos/v2/mk.mjs → omni-prompts.json);
// lô 2 (2026-12-05/06) s026 s038 s047 s054 s058 s070 Omni (mk2.mjs → omni-prompts-2.json). Clip gốc videos/v2/<id>-<model>.mp4,
// bản dùng videos/<id>.mp4. Tốc độ gốc. Chưa làm: s077, s090 (hết tín dụng).
const CLIP_SRC = { s001: "veo", s004: "omni", s006: "omni", s007: "omni", s009: "omni", s026: "omni", s038: "omni", s047: "omni", s054: "omni", s058: "omni", s070: "omni" };
fs.mkdirSync(DIR + "videos", { recursive: true });
const CLIPS = [];
for (const [id, m] of Object.entries(CLIP_SRC)) if (fs.existsSync(DIR + `videos/v2/${id}-${m}.mp4`)) {
  fs.copyFileSync(DIR + `videos/v2/${id}-${m}.mp4`, DIR + `videos/${id}.mp4`); CLIPS.push(id);
}
for (const id of CLIPS) scenes[Number(id.slice(1)) - 1].video = CLIP_SRC[id];
for (const [n, c] of Object.entries(CAMERA)) if (!CLIPS.includes("s" + String(n).padStart(3, "0"))) scenes[n - 1].camera = c;

const SLUG = "1954-dien-bien-phu";
const project = {
  title: "1954 – Điện Biên Phủ",
  series: "Series Võ Nguyên Giáp – Tập 3",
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
  voiceNote: "vibi.pro, giọng Tuấn Anh = ElevenLabs HG0MlJIknmaXREpTckfK, eleven_v3, stability 0.5, speed 1, lời từ tts-ngat-nhip.txt (CHƯA ĐỌC)",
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
// BLANK cần chèn chữ sau khi có ảnh: s025 bảng gỗ đỉnh đèo (ĐÈO PHA SÔNG), s060 băng giấy đỏ (XUÂN GIÁP NGỌ),
// s066 bảng gỗ (MƯỜNG PHĂNG), s082 bảng gỗ ở hào (ĐỒI A1), s090 dải đỏ trên cờ (QUYẾT CHIẾN QUYẾT THẮNG, vàng, nắn theo nếp cờ),
// s092 bảng tên (GIƠ-NE-VƠ 1954), s099 bức điện (THẦN TỐC).
// Để trống có chủ đích: đồng hồ s003, mẩu điện s035, lịch xé s097, bản đồ.
