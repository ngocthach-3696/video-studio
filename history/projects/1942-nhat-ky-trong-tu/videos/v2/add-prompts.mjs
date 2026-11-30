// Omni 1.2 Flash prompts, episode 1942 (10 clips in the hook, user 2026-11-28: "tập trung các ảnh đầu").
import fs from "fs";
const A = "Animate this exact flat 2D cartoon illustration. The first frame must be identical to the attached image: same framing, same size and position of every character and object, no reframing, no crop, no zoom. Locked-off static camera the whole time, no zoom, no pan. ";
const Z = " Keep the exact flat cartoon style, thick outlines, flat colours. No new characters, no new objects, no text, no letters, no Chinese characters, no flowers, no petals. Ambient sound only, no music, no voices.";
const P = {
  s001: "Main motion: the man at the bamboo table slowly writes with the pen, his hand moving along the paper in small strokes, then pauses and lowers his eyes sadly; mouth closed the whole time. Ambient layer: the small oil-lamp flame flickers softly, rain keeps falling outside the window, leaves outside sway. The paper shows only wavy grey lines.",
  s003: "Main motion: the hand slowly lifts the woven rattan lid a little higher while the other hand gently lifts the folded indigo shirt a few centimetres out of the suitcase. Ambient layer: faint dust motes float in the dim lamp light. The walking stick stays still on the bamboo floor.",
  s005: "Main motion: the two men with joined hands bow their heads slowly once, eyes lowered with grief, mouths closed. Ambient layer: thin incense smoke curls upward from the incense sticks, the candle flame flickers, the paper lantern sways very slightly. The framed portrait stays exactly the same.",
  s006: "Main motion: the seated man breathes calmly and slowly raises his eyes toward the barred window, a peaceful face, mouth closed. Ambient layer: dust motes drift slowly in the pale beam of light from the window. The door and walls stay still.",
  s009: "Main motion: the man writes slowly in the notebook with the pencil, small steady strokes, a calm focused face, mouth closed; his foot stays locked in the wooden stocks. Ambient layer: the lamp flame on the wall flickers and its warm glow pulses softly. The notebook shows only wavy grey lines.",
  s010: "Main motion: low night clouds drift slowly across the moon and the mountain peaks. Ambient layer: thin mist slides along the valley, one tiny window light in the small building flickers. The sky contains ONLY clouds and the moon: no birds, no streaks.",
  s012: "Main motion: the man at the barred window slowly turns his eyes toward the outside and a faint calm smile appears, his hand stays resting on the window ledge, mouth closed. Ambient layer: the small cloud outside drifts slowly, soft light shifts on the stone wall.",
  s013: "Main motion: the beam of light on the table slowly brightens and warms, and fine dust motes float and sparkle in it. Ambient layer: the closed notebook's cover edge lifts very slightly as if in a breath of air, then settles. Nobody in the scene: no people, no hands.",
  s015: "Main motion: the long line of small soldiers far below keeps marching along the winding path. Ambient layer: the bamboo leaves sway in the wind, the clouds drift slowly. The man in indigo stays almost still behind the bamboo, only his eyes follow the soldiers, mouth closed.",
  s026: "Main motion: the rooster on the fence post lifts its head and crows, chest puffing, wings flapping a little. Ambient layer: the lantern held by the soldier sways gently and its glow flickers; the three men stay standing in place at the gate. The sky contains ONLY stars and the moon.",
};
const out = {}; for (const [k, v] of Object.entries(P)) out[k] = A + v + Z;
fs.writeFileSync(new URL("./omni-prompts.json", import.meta.url), JSON.stringify(out, null, 1));
console.log(Object.keys(out).join(" "));
