import fs from "node:fs";
// AI clips, tập lẻ Địa đạo Củ Chi (2026-12-15). User: "làm luôn clip AI đi, tập trung các ảnh đầu, rồi render" -> Omni 1.2 Flash (4 s, 12 cr).
// s001 câu 5,1 s -> 2 clip nối: s001b bắt đầu từ khung cuối của s001-omni.mp4.
const H = "Animate this exact flat 2D cartoon illustration. The first frame must be identical to the attached image: same framing, same size and position of every character and object, no reframing, no crop, no zoom out. Locked-off static camera the whole time, no zoom, no pan. ";
const T = " Keep the exact flat cartoon style, thick outlines, flat colours, every face exactly as drawn. No new characters, no new objects, no text, no letters, no flowers, no petals, no blood. The sky contains only clouds and what is already drawn, no streaks, no fire shapes in the sky. Every hand has exactly five fingers. Ambient sound only, no music, no voices.";
const SHUT = " Mouths closed the whole time.";
const M = {
 s001: "Main motion: the long column of soldiers marches slowly forward along the forest path, small steady steps, rifles bobbing slightly." + SHUT + " Ambient layer: the helicopters in the sky drift slowly forward, their rotors spin, the tree leaves sway gently. Nobody leaves the frame, no new soldiers appear.",
 s001b: "Continue the same scene: the long column of soldiers keeps marching slowly forward along the forest path, small steady steps." + SHUT + " Ambient layer: the helicopters in the sky drift slowly, rotors spinning, leaves sway gently. Nobody leaves the frame, no new soldiers appear.",
 s003: "Main motion: thick white smoke pours out of the grey canister and curls down into the hole, the canvas hose twitches as water flows. The two soldiers only blink and breathe." + SHUT + " Ambient layer: the small pump vibrates, leaves sway gently.",
 s004: "Main motion: the yellow bulldozers roll slowly forward, a tree in front of the nearest blade tips over, chunks of red earth tumble off the blade. Ambient layer: clouds of red dust billow and drift. The small soldiers only walk a step or two. Nobody leaves the frame.",
 s009: "Main motion: the orange flames on the burning helicopters flicker and leap, sparks rise. Ambient layer: thick black smoke rolls slowly upward and drifts to the side, the dark clouds drift. The helicopters do not move, no explosions, no people.",
 s011: "Main motion: the wooden trapdoor lid lifts a tiny bit more and settles, the warm lamp light inside the tunnel flickers softly. Ambient layer: a few dry leaves on the ground stir in a light breeze, the jungle leaves sway. No people appear.",
 s020: "Main motion: the orange explosion on the surface puffs and fades into a cloud of dust and small clods of earth falling back. Ambient layer: inside the tunnel below a little dust trickles from the ceiling, the tunnel walls stay whole and do not crack or collapse. No people.",
 s029: "Main motion: the young man lying in the tunnel breathes slowly, his chest rises and falls, he blinks once." + SHUT + " Ambient layer: tiny dust specks float slowly in the thin beam of light coming down the bamboo pipe.",
 s037: "Main motion: white mist slowly drifts out of the small grey can in the soldier's hand and floats down toward the hole in the ground. The soldier stays still, he only moves his hand slightly. Ambient layer: jungle leaves sway gently in the breeze.",
 s044: "Main motion: the soldier crawls forward a little on his elbows, slowly, sweat drop sliding down his face, he blinks." + SHUT + " Ambient layer: the yellow flashlight beam trembles slightly on the red clay ahead, a little dust falls from the tunnel ceiling.",
 s049: "Main motion: thick white smoke rolls slowly along the narrow tunnel toward the camera, filling more of the space. Ambient layer: the yellow flashlight beam flickers and blurs in the smoke. No people, no faces.",
 s054: "Main motion: a thin wisp of white smoke curls slowly up from the canister and drifts away. Ambient layer: leaves around the tunnel opening sway gently in the breeze. The gas mask on the ground does not move. No people.",
 s092: "Main motion: the wooden trapdoor lid slowly lowers and closes a little more, the warm lamp light glowing through the gap gets thinner. Ambient layer: the leaves of the evening forest sway gently, a few fireflies blink. No people appear.",
};
const out = Object.fromEntries(Object.entries(M).map(([k, v]) => [k, H + v + T]));
fs.writeFileSync(new URL("./omni-prompts.json", import.meta.url), JSON.stringify(out, null, 1));
console.log(Object.keys(out).join(" "));
