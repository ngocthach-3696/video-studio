import fs from "node:fs";
// AI clips, episode 1954 (2026-12-04): Flow has only 66 credits. User: "làm 5 video trc", "tập trung video vào đầu tập",
// "cứ làm nhé" -> s001 Veo 3.1 Lite (8 s, 10 cr; line 1 ~6 s) + s004 s006 s007 s009 Omni 1.2 Flash (4 s, 12 cr). Keep clips, do NOT render yet.
const H = "Animate this exact flat 2D cartoon illustration. The first frame must be identical to the attached image: same framing, same size and position of every character and object, no reframing, no crop, no zoom out. Locked-off static camera the whole time, no zoom, no pan. ";
const T = " Keep the exact flat cartoon style, thick outlines, flat colours, every face exactly as drawn, mouths closed the whole time. No new characters, no new objects, no text, no letters, no Chinese characters, no flowers, no petals, no blood. The sky contains only clouds and what is already drawn, no streaks, no fire shapes. Ambient sound only, no music, no voices.";
const M = {
 s001: "Main motion: thin grey smoke drifts slowly sideways across the valley below, white clouds drift slowly, the soldier on the right with binoculars slowly lowers them a little and blinks. Ambient layer: leaves and grass at the edge of the trench sway gently. The big gun and the other soldiers stay still, they only breathe.",
 s004: "Main motion: the officer on the left taps his finger twice on the map, the two officers on the right nod eagerly once, mouths closed. Ambient layer: the small oil lamp flame flickers softly, leaves outside the door sway. The map and its red arrows stay exactly the same. Every hand has exactly five fingers.",
 s006: "Main motion: the man sitting on the bed blinks slowly, takes one slow deep breath, his shoulders rise and fall, mouth closed, he stays seated. Ambient layer: the oil lamp flame on the table flickers softly, its warm light trembles on the bamboo wall, the night jungle outside the door is still.",
 s007: "Main motion: the tired man blinks slowly once and narrows his eyes a little, mouth closed, head still. Ambient layer: the green herb leaves tied on the white headband tremble slightly in a light breeze. Nothing else moves.",
 s009: "Main motion: the oil lamp flame flickers, its warm light trembles on the sandbags and the table. Ambient layer: a thin wisp of smoke rises slowly from the lamp chimney. The grenade, the beret and the table stay exactly still. Nobody appears.",
};
const out = Object.fromEntries(Object.entries(M).map(([k, v]) => [k, H + v + T]));
fs.writeFileSync(new URL("./omni-prompts.json", import.meta.url), JSON.stringify(out, null, 1));
console.log(Object.keys(out).join(" "));
