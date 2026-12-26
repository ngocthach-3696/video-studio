// usage: node build-project.mjs  -> flow-jobs.json (mỗi ảnh một job) + project.json. Tập lẻ "Điện Biên Phủ trên không" (1972).
// Cảnh k = dòng k của kich-ban.md (88 cảnh). REUSE = ảnh đã có từ đợt đầu. EXTRA = ảnh thứ hai (b), thứ ba (c) cho câu dài (scene.shots). HF = cảnh HyperFrames, không gen ảnh.
import fs from "node:fs";
import { fileURLToPath } from "node:url";
const DIR = fileURLToPath(new URL(".", import.meta.url));

const characters = {
  "thuan": { name: "Dương Văn Thuận, sĩ quan điều khiển Tiểu đoàn 59", look: "young Vietnamese officer, olive-green jacket, headset" },
  "van": { name: "Đinh Thế Văn, tiểu đoàn trưởng Tiểu đoàn 77", look: "small thin officer of 35, sharp face, olive cap" },
  "phiet": { name: "Nguyễn Văn Phiệt, tiểu đoàn trưởng Tiểu đoàn 57", look: "officer of 34, round face, olive jacket" },
  "vien": { name: "Phạm Thị Viễn, tự vệ Mai Động", look: "factory woman of 21, dark-blue work jacket" },
  "tuan": { name: "Phạm Tuân, phi công MiG-21", look: "pilot of 25, white helmet, dark leather jacket" },
  "bac-1969": { name: "Bác Hồ", look: "như ảnh đã duyệt tập 1975" },
  "giap-1975": { name: "Đại tướng Võ Nguyên Giáp", look: "như ảnh đã duyệt tập 1975" },
};

const STYLE = "Create a NEW image. Use the first attached cartoon image ONLY as the art-style reference: copy ONLY its drawing style, NEVER its content: do not copy any people, children, buildings, gates, trees or pink blossoms from it. Drawing style: a simple TV-cartoon look, big heads, simplified bodies, round white eyes with black dot pupils, bold simple eyebrows, simple line nose, simple mouth, very flat solid colours, thick uniform black outlines, no shading, no gradients, no texture, bright even light. Colours vivid and eye-catching like a bright TV cartoon (clear blue sky with white clouds for day scenes, ochre-yellow Hanoi walls, green shutters, brick red, warm wood, fresh green, orange accents), strong clean contrast, no pale or washed-out areas. Night, shelter and sad scenes stay flat too: flat navy sky, flat dark walls, flat yellow lamp light. ";
const CAST = "The other attached images are APPROVED character sheets: draw those characters with EXACTLY the same face, hair and clothes as in their sheets (do not copy the sheet layout or the beige background). ";
const END = " Characters large in the frame (about 60% of the frame height) unless the shot is a wide view; frame full edge to edge with period details, three depth layers. Every person has EXACTLY two arms and two hands. Historically accurate for 1972: no modern objects, no smartphones, no flat screens. No flags at all. No badges, no insignia, no rank stars, no unit patches, no numbers or markings on uniforms, vehicles or aircraft. No blood, no wounds, no gore, no dead bodies, no skeletons, no weapons pointed at anyone. NO pink or white blossoms anywhere: no cherry trees, no peach trees, no flowering trees, no falling petals. No old man with a grey goatee. No text, no letters, no numbers, no captions, no watermark anywhere; any sign, board, paper, book or map is BLANK or shows ONLY plain lines, never letters, never fake words. Generate exactly 1 image, vertical 9:16.";
const TOP = " Keep the top quarter of the frame simple (sky, wall top, roof or darkness), room for a big title.";
const NOBODY = " Nobody in the scene: no people, no figures, no faces.";
const HANDS = " Only hands visible, no faces.";
const BACEND = END.replace(" No old man with a grey goatee.", "");
const TODAY = END.replace("Historically accurate for 1972: no modern objects, no smartphones, no flat screens.", "Set in Hanoi in recent years, simple and calm, no smartphones, no screens.");
// địa điểm và nhóm người (hằng số để mọi cảnh khớp nhau)
const BUNK = "a narrow low concrete air-raid shelter under a Hanoi hotel in 1972: bare grey concrete walls, a long green wooden bench, one hanging bulb";
const LOBBY = "the lobby of an old French-colonial Hanoi hotel in 1972: cream walls, dark wood panels, tall windows with green shutters, checkered floor, a ceiling fan";
const REC = "a portable 1970s reel-to-reel tape recorder with two round reels and a small silver microphone on a cable";
const ST = "an old Hanoi street in winter 1972: low ochre-yellow houses with brown tiled roofs and green shutters, bicycles, and round one-person shelter holes with concrete lids along the pavement";
const PEOPLE = "Hanoi townspeople of 1972 in dark padded cotton jackets, woollen scarves and conical hats";
const B52 = "huge dark-grey B-52 bombers with very long swept-back wings and eight engines hanging in pairs under the wings, no markings";
const SAM = "long slim pale-green SA-2 missiles with small fins, each on a slanted launcher inside a round earth ring";
const CREW = "young Vietnamese missile soldiers of 1972 in plain olive-green jackets, bareheaded, clean-shaven";
const CAB = "inside a cramped dark missile control cabin of 1972: a wall of dials and knobs, three round green radar screens, a small red lamp";
const RUIN = "a poor crowded Hanoi street completely destroyed by bombs: endless heaps of broken bricks, tiles and wooden beams, a few bare broken walls, a grey winter sky";
const PARIS = "a formal conference room in Paris in 1972 with tall windows, gilded panels and a big round table covered with green cloth";
const US = "American airmen of 1972 in plain olive-green flight suits with nothing written on them";
const NIGHT = " Night, flat navy sky.";

const VAN = ["van"], PH = ["phiet"], VI = ["vien"], TU = ["tuan"];
const OLD = "two long slim SA-2 missiles with small fins, visibly old: faded pale-green paint with scratches and a few repair patches";
const FIRE = "a huge dark-grey eight-engine bomber wrapped in bright orange flames with a long trail of black smoke, falling";
const WORK = "Vietnamese factory workers of 1972, young women and men in dark-blue work clothes and padded jackets, some with plain steel helmets";
const F4 = "small grey fighter jets with bent wing tips, no markings";
const MIG = "a small silver MiG-21 jet with delta wings, a long pointed nose and no markings";
const VILL = "Vietnamese villagers of 1972 in brown and indigo peasant clothes and conical hats";
const S = [
  // ── Hook
  /* 1 */ [`In a dim repair workshop at night, ${OLD}, lie side by side on wooden trolleys, large in the frame, pointing toward the viewer at a slant; one hanging lamp shines on them, dust in the light, cobweb between their fins.` + NOBODY + TOP, []],
  /* 2 */ [`Corner of an old army workshop: a row of dusty faded missiles without noses covered by grey canvas sheets, a chain with a padlock across them; one old Vietnamese mechanic in blue overalls stands before them scratching his head, seen from behind.`, []],
  /* 3 */ [`Dawn, dark blue sky with an orange line at the horizon: one long missile has just left its slanted launcher in a round earth ring, riding on a bright orange flame, big clouds of white smoke and dust; soldiers crouch with hands on their ears, seen from behind.` + TOP, []],
  /* 4 */ [`Dark blue dawn sky over the rice fields near Hanoi: TWO huge dark-grey eight-engine bombers wrapped in bright orange flames fall at different heights with long curved trails of black smoke; tiny villages and a river below.` + NOBODY, []],
  /* 5 */ [`REUSE`, []],
  /* 6 */ [`REUSE`, []],
  /* 7 */ [`REUSE`, []],
  /* 8 */ [`Seen from behind: a single young Vietnamese missile soldier in plain olive-green stands on an earth wall at night next to a missile on its launcher and looks up into an enormous wall of thick white fog that fills the whole sky; inside the fog only a faint dark shadow of a giant long-winged aircraft.` + TOP, []],
  /* 9 */ [`REUSE`, []],
  // ── Hồi 1
  /* 10 */ [`REUSE`, []],
  /* 11 */ [`In a bamboo headquarters hut in 1967: three Vietnamese officers in plain olive uniforms, clean-shaven, bend over a long hand-drawn map with only plain lines; one slides his finger from the top all the way down to the narrow middle of the map; an oil lamp.`, []],
  /* 12 */ [`REUSE`, []],
  /* 13 */ [`REUSE`, []],
  /* 14 */ [`A bombed clearing in central Vietnam in 1967: broken launchers and bent missile parts beside big craters, burnt trees, smoke; ${CREW} with tired muddy faces look at the damage, one holds his cap in his hand.`, []],
  /* 15 */ [`Late afternoon in 1967 over green jungle hills: one long missile climbs steeply from the bushes on a bright flame and white smoke trail; high above, one of three huge eight-engine bombers is hit and burns orange.` + NOBODY + TOP, []],
  /* 16 */ [`Night in a small earth bunker lit by an oil lamp: two muddy ${CREW}, one with a bandaged forearm, sit close together and write and draw eagerly in small notebooks, on the pages only plain lines and little drawings of planes and wavy stripes.`, []],
  /* 17 */ [`Night sky: exactly three ${B52} fly in a triangle, and from many small round antennas on their bellies strong wavy white circles and zigzag lines burst out in all directions and overlap each other until they fill the sky.` + NOBODY + TOP, []],
  /* 18 */ [`REUSE`, []],
  /* 19 */ [`Foggy night in an old lane of Hanoi, ochre-yellow houses, wet brown muddy ground after rain, tropical trees with green leaves: a sly cartoon thief in a dark hooded cloak with a sack tiptoes away through the fog, but leaves a clear line of dark footprints in the mud behind him; far behind, a watchman with a lantern has found the footprints. No snow, no ice, no winter whiteness anywhere.`, []],
  /* 20 */ [`REUSE`, []],
  /* 21 */ [`REUSE`, []],
  /* 22 */ [`REUSE`, []],
  // ── Hồi 2
  /* 23 */ [`(HyperFrames: 129 chiếc B-52)`, []],
  /* 24 */ [`REUSE`, []],
  /* 25 */ [`(HyperFrames: bản đồ, B-52 bay vào Hà Nội)`, []],
  /* 26 */ [`REUSE`, []],
  /* 27 */ [`Night view over a missile site at the edge of Hanoi: two missiles climb on bright flames with two parallel white smoke trails and pass far beside the tiny dark shapes of high bombers, exploding as small white bursts in empty sky; ${CREW} below look up, disappointed.`, []],
  /* 28 */ [`${CAB}: the young officer with the headset and three ${CREW} sit shoulder to shoulder, tense, staring at the round green screens full of white snow stripes; sweat drops.`, ["thuan"]],
  /* 29 */ [`Extreme close view of a round green radar screen full of thin messy white stripes; in the middle one single thick smooth very bright vertical band stands out clearly.` + NOBODY, []],
  /* 30 */ [`${CAB}: close view of the young officer, determined eyes fixed on the screen, his finger pressing a big round red button on the panel; green light on his face.`, ["thuan"]],
  /* 31 */ [`Night over dark rice fields north of Hanoi: a huge burning ball of orange fire with a long trail of smoke falls in a curve toward the fields; two thin white missile trails in the navy sky; small villagers with conical hats watch from a dike, seen from behind.` + TOP, []],
  /* 32 */ [`Night in a muddy rice field: a Vietnamese officer of about 40 in a plain olive uniform, clean-shaven, kneels on top of the huge broken grey body of a crashed aircraft and prises at a small metal plate with a short tool; soldiers below hold up torches; smoke.`, []],
  /* 33 */ [`Underground command room in Hanoi in 1972: the Vietnamese general with grey temples turns joyfully with open arms to a group of smiling older officials in plain dark tunics, clean-shaven; in the foreground, forgotten on the desk, the black telephone receiver lies off its hook with small sound lines coming out.`, ["giap-1975"]],
  // ── Hồi 3
  /* 34 */ [`Funny imaginary scene in a workshop inside a big white thought-cloud: three mechanics in blue overalls on ladders try to screw a second long missile on top of an already standing missile, so that it becomes absurdly tall and bends; bright daylight.`, []],
  /* 35 */ [`(HyperFrames: tầm cao SAM-2 và B-52)`, []],
  /* 36 */ [`(HyperFrames: cách ba điểm)`, []],
  /* 37 */ [`Night: a long pale-green missile with a bright flame flies upward INSIDE a wide glowing white band of fog like on a road of light; far ahead at the end of the band the dark shape of a huge eight-engine bomber; below a small radar dish on the ground from which the band seems to start.` + NOBODY, []],
  /* 38 */ [`(HyperFrames: cách đón đầu)`, []],
  /* 39 */ [`Classroom hut of a missile unit in autumn 1972: ${CREW} sit on wooden benches, most of them shake their heads or shrug doubtfully with raised eyebrows; at the front an instructor in a plain olive uniform holds a small wooden model of a bomber beside a dark-green board with only one curved chalk line.`, []],
  /* 40 */ [`Night at a missile site beside the Red River dike: the thin battalion commander alone under a lamp bends over a wooden box, drawing curved lines and angles on paper with a pencil and a set square, stubborn bright eyes, a small half-smile; a missile launcher behind him.`, VAN],
  /* 41 */ [`Night sky above Hanoi: one huge dark-grey eight-engine bomber flies straight on in the middle toward the viewer, while four ${F4} turn sharply away to the left and right in curves, leaving it alone; curved white lines behind them.` + NOBODY, []],
  /* 42 */ [`${CAB}: the thin battalion commander leans forward with wide amazed eyes; on the big round green screen in front of him, between messy white stripes, one big solid bright spot shines very clearly.`, VAN],
  /* 43 */ [`${CAB}: close view of a hand quickly turning a big switch off, a round stopwatch with plain marks and no numerals in the other hand, green light, sweat drops.` + HANDS, []],
  /* 44 */ [`Before dawn at a missile site by a river dike: two missiles rise one behind the other on bright flames, two bent white smoke trails curve forward in the same direction; the thin battalion commander's figure small at the cabin door with raised arm.`, VAN],
  /* 45 */ [`Sunny winter day at a missile site: the thin battalion commander and exactly four ${CREW} stand proudly side by side with arms on each other's shoulders in front of a missile launcher, tired happy smiles, seen from the front.`, VAN],
  // ── Hồi 4
  /* 46 */ [`Dawn at a missile site near Hanoi: a round earth ring with six slanted launchers, five of them EMPTY and only one still carries a missile; two ${CREW} stand looking worried at the empty launchers.`, []],
  /* 47 */ [`${CAB}: a missile soldier with raised open hand holds back his comrade's finger from a red button; through the open cabin door small fighter jets race past in the evening sky, and far behind them, high and big, the dark outline of a huge eight-engine bomber.` + TOP, []],
  /* 48 */ [`Night workshop full of light: Vietnamese mechanics, women and men in blue overalls with rolled-up sleeves, scrub and wash a long old faded missile on a trolley with brushes, rags and buckets, foam and water drops, determined faces, sweat drops.`, []],
  /* 49 */ [`Night at a missile site: the young battalion commander with the round face stands at the roadside and receives a truck carrying a long missile under canvas, he lays one hand on the missile and nods seriously; two ${CREW} beside him.`, PH],
  /* 50 */ [`Night view from far below: a long straight line of ${B52} one behind another follows exactly the same dotted path in the sky; on the dark ground in front ${SAM} already point at that path.` + NOBODY + TOP, []],
  /* 51 */ [`Before dawn at a missile site: a wide round earth ring with exactly FOUR slanted launchers: the two on the left are bare EMPTY frames, the two on the right hold one old missile each. EXACTLY TWO missiles in the whole picture, not three; the young battalion commander with the round face stands in the middle, small, seen from behind, looking at the two missiles.`, PH],
  /* 52 */ [`${CAB}: close view of the young battalion commander with the round face, calm and very serious, holding up exactly ONE finger to his crew; three ${CREW} look at him with wide eyes and hold their breath.`, PH],
  /* 53 */ [`Before dawn, front view: the young battalion commander with the round face stands upright between ${OLD}, one on each side of him on low launchers; his right hand lies on the RIGHT side of his chest; lamp light, quiet proud look.`, PH],
  /* 54 */ [`Before dawn: one old faded missile bursts out of its launcher on an enormous orange flame, white smoke rolls over the earth ring; next to it the last missile still waits on its launcher; deep blue sky.` + NOBODY + TOP, []],
  /* 55 */ [`Dawn: all launchers empty now, the very last missile climbs steeply into a deep-blue and orange sky leaving one tall white smoke column, ${CREW} below look up holding each other's arms, seen from behind.` + TOP, []],
  /* 56 */ [`Morning after the battle: a wide view over winter rice fields and villages around Hanoi, several separate tall columns of black smoke rise far apart on the horizon; in the foreground ${VILL} on a dike point at them and cheer.`, []],
  /* 57 */ [`Seen from inside the cockpit over the shoulders of two American pilots in helmets, seen from the back: the whole night sky in front is full of rising bright orange missile lights and white bursts, the pilots duck.`, []],
  /* 58 */ [`Wide night view: on the right side the lit roofs and lake of Hanoi with a ring of missiles on launchers pointing up like a protecting fence; on the left side high in the sky three ${B52} make a wide turn away from the city, a curved dotted line behind them.` + NOBODY, []],
  // ── Hồi 5
  /* 59 */ [`Daytime over Hanoi: two ${F4} rush very low over brown tiled roofs, while from many rooftops, factory yards and dikes at once lines of small orange tracer dots rise toward them; laundry flies up, speed lines.` + NOBODY, []],
  /* 60 */ [`Night on the sandy bank of the wide Red River: ${WORK} stand ready around two anti-aircraft machine guns with long thin barrels on round mounts pointing up into the sky, sandbags around; the long dark steel bridge of Hanoi far behind.` + TOP, []],
  /* 61 */ [`Night over the river bank: a sleek dark swept-wing jet shoots past extremely low from left to right as a streak of light, one single short row of bright orange tracer dots from the ground meets its belly; ${WORK} at the gun lean back from the wind.`, []],
  /* 62 */ [`Close view on a wooden ammunition box in morning light: exactly nineteen empty brass cartridge cases standing in neat rows; two hands of a worker in dark-blue sleeves put down the last one.` + HANDS + TOP, []],
  /* 63 */ [`Grey morning: the young factory woman sits alone on a pile of broken bricks before her ruined small house, holding a folded old jacket of her father against her chest, eyes lowered, dignified sadness.`, VI],
  /* 64 */ [`Portrait: the young factory woman with a plain WHITE mourning headband tied around her forehead stands upright beside an anti-aircraft machine gun, one hand on the gun mount, firm eyes looking up to the sky, wind in her hair; grey winter sky, the river behind.`, VI],
  /* 65 */ [`Night sky seen from old roofs in Hanoi: very many ${B52} come at the same time from the left, the right and the middle in many small triangles, filling the sky; searchlight beams.` + NOBODY + TOP, []],
  /* 66 */ [`Close quiet view on broken bricks: a small cloth school bag, a wooden spinning top, a rag doll and a few very small sandals lie in a neat row covered with grey dust.` + NOBODY, []],
  /* 67 */ [`Night at a missile site near Hanoi: a full ring of ${SAM}, every launcher carries a missile, all pointing up to the navy sky; ${CREW} stand ready beside them with raised heads.`, []],
  // ── Hồi 6
  /* 68 */ [`Night at a small mountain airfield: ${MIG} races along the runway and lifts off with a long orange flame at its tail, dark mountains behind, runway lamps, two ground crew men crouch and wave, seen from behind.` + TOP, []],
  /* 69 */ [`Night view from inside a small jet cockpit over the pilot's helmet, seen from behind: far ahead in the black sky two parallel rows of small yellow lights and the dim outline of two huge long-winged bombers; moonlit clouds below.`, []],
  /* 70 */ [`Close view in a small jet cockpit at night: the young pilot with raised visor, calm sharp eyes looking ahead, one hand a little raised as if to say wait, a tiny patient half-smile; dim green instrument light.`, TU],
  /* 71 */ [`Night sky: ${MIG} flies close behind and a little below a gigantic dark-grey eight-engine bomber, the bomber's huge tail and rows of lights fill most of the picture, the jet looks tiny.` + NOBODY, []],
  /* 72 */ [`Night sky high above the clouds: ${MIG} has just fired two bright small missiles side by side toward the tail of a huge dark-grey eight-engine bomber on the left; bright trails, speed lines, moon.` + NOBODY, []],
  /* 73 */ [`${CAB}: a missile crew of exactly five young Vietnamese soldiers in plain olive-green jackets sits silent with lowered heads, one clenches his fist on the desk, one covers his eyes with his hand; the commander, about 35, holds a telephone receiver lowered in his hand.`, []],
  /* 74 */ [`Three young Vietnamese students of 1972, exactly three, one with round glasses, walk smiling out of a yellow university building in Hanoi in white shirts with books under their arms; sunny day, green trees.`, []],
  /* 75 */ [`Extreme close view of a round green radar screen: the whole screen is filled with thin messy green noise stripes and in the middle stands ONE thick smooth vertical pale-green band, much brighter and wider than the rest; NO sweeping beam, NO circles; at the edge of the frame a young man with round glasses, plain olive-green jacket, watches it closely, one hand on a small wheel; green light on his glasses.`, []],
  /* 76 */ [`Night above the roofs and lakes of Hanoi: ${FIRE} slowly like a giant torch that lights up the whole city orange; tiny people on the roofs raise their arms, seen from behind.`, []],
  /* 77 */ [`Daylight: a big broken piece of a dark-grey bomber with a wheel sticks out of a small green pond between old low Hanoi houses and small vegetable and flower gardens; ${PEOPLE} stand on the bank and look at it, amazed.`, []],
  /* 78 */ [`Night sky over dark mountains: ${MIG} extremely close behind the tail of a gigantic dark-grey eight-engine bomber, the bomber already burns bright orange in the middle and the light shines on the small jet.` + NOBODY + TOP, []],
  /* 79 */ [`A quiet command room at night: three Vietnamese air force officers in plain olive uniforms stand around a table with a big old microphone and a headset, one bends to the microphone calling, the others listen motionless with sad worried eyes; a clock with plain marks and no numerals.`, []],
  // ── Kết
  /* 80 */ [`Calm sunny morning over Hanoi: clear blue sky, people climb out of the round shelter holes along ${ST}, look up and breathe out, a girl stretches her arms.` + TOP, []],
  /* 81 */ [`Early 1973: ${US} with duffel bags walk up the ramp of a big grey transport plane in a long line, ALL seen from the back; tropical evening sky.`, []],
  /* 82 */ [`(HyperFrames: 34 và 15)`, []],
  /* 83 */ [`Front view through the glass of a big round green radar screen full of white stripes: behind it the lit faces of three young ${CREW} look straight at the viewer with intense searching eyes.`, []],
  /* 84 */ [`Moonlit road in central Vietnam: a line of ${CREW} with leaves on their backs walks forward into thick white fog, the first one holds a lamp whose light opens a clear path through the fog; seen from behind.`, []],
  /* 85 */ [`Warm workshop light: an old Vietnamese mechanic with short grey hair, clean-shaven, blue overalls, gently wipes the nose of an old faded missile with a cloth like something precious, a satisfied smile.`, []],
  /* 86 */ [`Sunrise at a missile site: the young battalion commander with the round face sits on an earth wall with a tin cup of tea, tired and peaceful, behind him two EMPTY launchers with thin smoke; golden light.`, PH],
  /* 87 */ [`Hanoi today: a small green pond surrounded by narrow colourful houses, in the middle of the water a big rusty broken piece of a bomber with a wheel; happy schoolchildren in white shirts and red scarves with school bags walk past along the railing, sunny afternoon.`, [], TODAY],
  /* 88 */ [`Peaceful winter night over Hanoi today: the old stone Turtle Tower on its little island in the lake, warm lights of houses mirrored in the water, a wide calm starry EMPTY sky, a young couple sits on a bench at the bank, seen from behind.`, [], TODAY],
];
// ảnh thứ hai cho câu dài: [prompt, nhân vật, thời điểm cắt (tỉ lệ câu), END riêng]
const EXTRA = {
  "3b": [`Dawn over flat winter rice fields near Hanoi: two tall separate white smoke columns of missiles stand in the deep-blue and orange sky, two bright small orange bursts high above.` + NOBODY, [], 0.72],
  "5b": [`REUSE`, [], 0.55],
  "7b": [`Close view of a polished desk in an American office in 1972: a desk calendar with completely blank pages, exactly three pages torn off lying beside it, and three small toy missiles in a row, the first two already tipped over; a hand in a dark sleeve tips the third.` + HANDS, [], 0.5],
  "10b": [`REUSE`, [], 0.5, BACEND],
  "12b": [`Daylight in Vinh Linh in 1967: a wide bare land full of round water-filled bomb craters, a few burnt tree trunks, high in the clear blue sky three thin white parallel trails of very high planes; two ${CREW} covered with leaves look up from a trench.`, [], 0.52],
  "14b": [`Night in the jungle in 1967: many ${CREW} together push and pull a radar trailer and missile parts by lamp light, assembling ONE complete launcher from pieces, tools in hand, united effort.`, [], 0.42],
  "16b": [`Close view of an open notebook under an oil lamp: only a drawing of a round radar screen with one thick wavy band and many thin lines beside a small drawing of an eight-engine bomber with a question mark shape made of smoke; a pencil in a hand.` + HANDS, [], 0.52],
  "22b": [`REUSE`, [], 0.68],
  "26b": [`REUSE`, [], 0.35],
  "26c": [`Evening at a missile site: ${CREW} run from their huts to the launchers and the control cabin, buttoning jackets, speed lines; a big hand-cranked siren in the foreground.`, [], 0.72],
  "32b": [`Night in a muddy rice field: two ${CREW} with torches hold up together one large torn flat piece of grey aircraft metal facing the viewer, straight and level, COMPLETELY BLANK smooth in the middle; behind them a huge broken tail of an aircraft smokes in the field.`, [], 0.62],
  "38b": [`Sunny village field in Vietnam in the 1960s: one boy throws a cloth ball far AHEAD of another boy who runs fast from left to right, a dotted curve shows the ball flying to the spot where the runner will arrive; happy faces, green grass, buffalo far behind.`, [], 0.45],
  "39b": [`Close view of a wooden table: the thin red handbook with a COMPLETELY BLANK cover, a small model of an eight-engine bomber wrapped in white cotton wool so that it can hardly be seen, a hand with a compass and a pencil stops helplessly above a paper with plain lines.` + HANDS, [], 0.45],
  "43b": [`Night: a small slim dark missile with fins dives from the sky along wavy sound-like rings straight toward a big radar dish on a trailer in an earth ring on the ground; danger, tilted frame, speed lines.` + NOBODY + TOP, [], 0.42],
  "44b": [`First light over rice fields: ${FIRE} down behind bamboo hedges and a village pond; ${VILL} step out of their houses and point.`, [], 0.58],
  "46b": [`High view of the night over Hanoi: very many thin white missile smoke trails rise from the dark ground all around the city like a forest of white threads.` + NOBODY, [], 0.45],
  "48b": [`Night on a country road near Hanoi: a truck without lights drives fast with one long missile under a net, the driver leans forward, bombs flash far away on the horizon; speed lines, dust.`, [], 0.62],
  "48c": [`Close view in a workshop: hands in work gloves connect a thick fuel hose to the side of an old faded missile, a gauge with plain marks, steam; determined eyes of a woman mechanic above.`, [], 0.36],
  "49b": [`Recruitment medical room in a northern Vietnamese village in 1959: a surprised old doctor in a white coat holds a stethoscope on the RIGHT side of the chest of a skinny young man in a white undershirt with a round face; the young man looks worried; a simple red heart shape glows on the right side of his chest.`, PH, 0.42],
  "50b": [`${CREW}, exactly three men, at a missile site at night, one points up along a line with a sure smile, another holds a thin red handbook; missiles ready behind them.`, [], 0.58],
  "52b": [`Close view of a control panel with two round red buttons side by side: a finger hovers above only ONE of them, the other hand is closed; green light.` + HANDS, [], 0.5],
  "54b": [`Dark blue dawn sky: one missile bursts in a big orange flash right beside a huge dark-grey eight-engine bomber, flames run along its wing; seen from below.` + NOBODY, [], 0.6],
  "55b": [`Orange dawn sky over a round green hill in flat rice fields: ${FIRE} toward the fields beyond the hill; birds fly up.` + NOBODY, [], 0.62],
  "58b": [`Three Hanoi children in padded jackets on a roof at dusk look up at a quiet empty sky, relieved smiles, a missile on its launcher small in the distance.`, [], 0.45],
  "62b": [`Morning on the river bank: ${WORK} jump and hug each other beside the anti-aircraft machine gun, one throws his cap; far behind mountains with a thin column of smoke.`, [], 0.5],
  "65b": [`Very wide high view of ${RUIN}, the ruined street runs straight to the horizon, thin smoke; a few tiny people with white headbands.`, [], 0.6],
  "68b": [`Night sky among clouds: ${MIG} slips low between dark mountain tops while four ${F4} pass high above without seeing it.` + NOBODY, [], 0.58],
  "72b": [`Night sky: an enormous round orange explosion fills the upper half, broken wing pieces fly, ${MIG} shoots past just above it, tilted, its silver belly shining orange.` + NOBODY, [], 0.45],
  "75b": [`Night: from a missile site in flat winter fields two missiles climb one behind the other with a clear gap between them, on bright flames, two white smoke trails; the open door of the control cabin glows green.` + NOBODY + TOP, [], 0.48],
  "79b": [`Quiet night sky with stars above white moonlit clouds: a single thin curved white trail of a small jet rises and ends in one bright star; on the edge of an airfield below an empty pilot's helmet lies on a wooden chair.` + NOBODY, [], 0.5],
  "80b": [`January 1973 in a huge gilded hall in Paris: four delegations in dark suits sit around one very big round table with green cloth, signing papers; crystal chandeliers.`, [], 0.55],
  "81b": [`Close, respectful portrait: the old leader with white hair and white beard in light-brown clothes looks up into a clear blue morning sky with a gentle smile, green garden and a wooden stilt house behind.`, ["bac-1969"], 0.42, BACEND],
  "84b": [`${CAB}, calm light: the young officer looks at the viewer with a small proud smile, on the desk before him a thin bright-red handbook with a COMPLETELY BLANK cover; behind him on the round green screen the white fog opens like a curtain and shows one clear dot.`, ["thuan"], 0.5],
};
const HF = { 23: "b52-129", 25: "duong-bay", 35: "tam-cao", 36: "ba-diem", 38: "don-dau", 82: "so-34-15" }; // cảnh n -> hyperframes/<tên>.mp4

const pad = (n) => "s" + String(n).padStart(3, "0");
const lines = [];
for (const l of fs.readFileSync(DIR + "kich-ban.md", "utf8").split(/\r?\n/)) { const m = l.match(/^(\d+)\.\s+(.*)$/); if (m) lines.push(m[2]); }
if (lines.length !== S.length) throw new Error(`kịch bản ${lines.length} câu, prompt ${S.length}`);
const job = (id, image, chars, end) => ({ id, refs: ["ref-style-2.jpg", ...chars.map((k) => `ref-${k}.jpg`)], prompt: STYLE + (chars.length ? CAST : "") + image + (end || END) });
const jobs = []; const push = (id, e, chars, end) => { if (e === "REUSE") { if (!fs.existsSync(DIR + `images/${id}.jpg`)) throw new Error("thiếu ảnh " + id); return; } jobs.push(job(id, e, chars, end)); };
const scenes = lines.map((text, i) => {
  let title; const m = text.match(/`\[([^\]]+)\]`\s*/);
  if (m) { title = m[1].replace(/\s*\|\s*/g, "\\N"); text = text.replace(m[0], ""); }
  const [image, chars, end] = S[i], n = i + 1;
  for (const k of chars) if (!characters[k]) throw new Error("nhân vật " + k);
  const s = { narration: text.replace(/\s*⚠.*$/, "").trim(), image };
  if (title) s.title = title;
  if (chars.length) s.characters = chars;
  if (!HF[n]) push(pad(n), image, chars, end);
  for (const c of ["b", "c"]) { const e = EXTRA[n + c]; if (e) { push(pad(n) + c, e[0], e[1], e[3]); (s.shots ||= []).push({ image: pad(n) + c, at: e[2] }); } }
  return s;
});
for (const n of [1]) scenes[n - 1].titleSize = 92;
scenes[25].titleTags = "\\move(350,190,540,190,1933,1934)"; // s026: tránh mặt đồng hồ, về giữa khi cắt sang s026b

// camera accents (src/camera.py): punch, whip, shake, black
const Z = (x, y, z, t = 0) => ({ t, x, y, z });
const PUNCH = (x, y, z, shake) => ({ path: [Z(0.5, 0.5, 1), Z(x, y, z, 0.45), Z(x, y, z * 1.03, 1)], ease: "out", ...(shake ? { shake: { at: shake, dur: 0.4, amp: 0.006 } } : {}) });
const WHIP = (dir) => ({ whip: { dir, dur: 0.3 }, path: [Z(0.5, 0.5, 1.07), Z(0.5, 0.5, 1, 1)] });
const BLACK = (s) => ({ black: s, path: [Z(0.5, 0.5, 1), Z(0.5, 0.5, 1.06, 1)] });
const SHAKE = { path: [Z(0.5, 0.5, 1.05), Z(0.5, 0.5, 1, 1)], shake: { at: 0.2, dur: 0.5, amp: 0.01 } };
const TILT_DOWN = { path: [Z(0.5, 0.3, 1.25), Z(0.5, 0.7, 1.25, 1)], ease: "inout" };

const CAMERA = {
  1: PUNCH(0.5, 0.55, 1.2), 7: PUNCH(0.5, 0.45, 1.3), 10: WHIP("left"), 14: SHAKE, 20: PUNCH(0.3, 0.55, 1.3), 24: PUNCH(0.5, 0.6, 1.35), 30: PUNCH(0.5, 0.6, 1.35, 0.5), 31: SHAKE,
  34: WHIP("right"), 42: PUNCH(0.5, 0.5, 1.3), 46: WHIP("left"), 53: PUNCH(0.5, 0.4, 1.2), 55: SHAKE, 59: WHIP("right"), 65: SHAKE, 66: BLACK(0.4), 70: PUNCH(0.5, 0.4, 1.3), 80: BLACK(0.4),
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

const SLUG = "1972-dien-bien-phu-tren-khong";
const project = {
  title: "Điện Biên Phủ trên không 1972", series: "Tập lẻ", preset: "cartoon-flat", format: "9:16", imageProvider: "manual",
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
// Chữ phải chèn: s021 bìa sổ đỏ CÁCH ĐÁNH B-52 (và s022b, s084), s032b mảnh xác B-52G.
