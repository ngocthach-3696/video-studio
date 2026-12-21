import fs from "node:fs";
// AI clips BẢN 2 (2026-12-19, người dùng: "làm song song giọng đọc và clip Omni đi, xong thì render lun").
// Omni 1.2 Flash (4 s, 12 cr). Dùng lại H/T/SHUT của mk.mjs. Id gửi Flow = "b2-sNNN" (ảnh tải lên tên veo2-b2-sNNN.jpg, khỏi trùng ảnh bản 1).
// Câu dài hơn ~4,6 s: nối clip "b2-sNNNb" bắt đầu từ khung cuối clip trước.
const src = fs.readFileSync(new URL("./mk.mjs", import.meta.url), "utf8");
const H = eval(src.match(/^const H = (".*");$/m)[1]);
const T = eval(src.match(/^const T = (".*");$/m)[1]);
const SHUT = " Mouths closed the whole time.";
const M = {
  s001: "Main motion: small turquoise waves roll gently onto the white sand beach and slide back, again and again, with a thin line of white foam. Ambient layer: the palm fronds sway softly in the breeze, the white clouds drift slowly to the right. No people, no boats appear.",
  s005: "Main motion: the moonlight glitters and ripples on the dark sea, the boat rocks very gently up and down. The young woman stands still, breathes slowly and blinks once; a few strands of her hair move in the night wind." + SHUT + " Ambient layer: the moon reflection shimmers, the dark clouds drift slowly. The two guards stand still, blinking once.",
  s008: "Main motion: the blue sea waves roll slowly all around the small green island, white foam rings its shore. Ambient layer: the white clouds drift slowly to the right, light glints on the water. No boats, no people appear.",
  s019: "Main motion: the two prisoners in front push the long wooden handle and the heavy stone mill turns slowly round, step by step; the prisoner behind shovels rice husks into a basket. Ambient layer: fine dust and rice-bran specks swirl and float in the air, the lantern flickers softly." + SHUT,
  s049: "Main motion: thin grey incense smoke rises from the incense pot in front of the white graves, curling slowly upward. Ambient layer: the dark pine trees sway very slightly in the night wind, tiny glowing incense tips flicker. No people, no ghosts, no new graves appear.",
  s069: "Main motion: the white lime powder keeps pouring down from the guard's tilted bucket through the iron bar grid, spreading into a white cloud of dust that falls on the prisoners below; the prisoners hunch lower and shield their heads with their arms." + SHUT + " Ambient layer: white dust specks float and settle slowly. The guard stays in place, no new people appear.",
  s012b: "Continue the same scene: the sailing warships keep rocking gently on the water, their sails and ropes move slightly, the small rowing boats keep gliding slowly toward the beach. Ambient layer: small waves roll onto the sand, palm leaves sway, the clouds drift. No people appear.",
  s069b: "Continue the same scene: the white lime powder keeps pouring down slowly through the iron bar grid as a white dusty cloud; the prisoners below stay hunched, shielding their heads with their arms." + SHUT + " Ambient layer: white dust specks float and settle slowly. The guard stays in place, no new people appear.",
  s074b: "Continue the same scene: the group keeps walking very slowly with small calm steps, staying in the frame; the commandant keeps his open hand gesturing politely forward." + SHUT + " Ambient layer: the tree leaves sway gently, the clouds drift. Nobody leaves the frame, nobody new appears.",
};
const out = Object.fromEntries(Object.entries(M).map(([k, v]) => ["b2-" + k, H + v + T]));
fs.writeFileSync(new URL("./omni-prompts-b2.json", import.meta.url), JSON.stringify(out, null, 1));
console.log(Object.keys(out).join(" "));
