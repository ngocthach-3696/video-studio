import fs from "node:fs";
// AI clips, tập lẻ Nhà tù Côn Đảo (2026-12-18). User: "làm 12 clip đi, tập trung vào đoạn đầu" -> Omni 1.2 Flash (4 s, 12 cr).
// s001 câu 5,0 s -> 2 clip nối: s001b bắt đầu từ khung cuối của s001-omni.mp4.
const H = "Animate this exact flat 2D cartoon illustration. The first frame must be identical to the attached image: same framing, same size and position of every character and object, no reframing, no crop, no zoom out. Locked-off static camera the whole time, no zoom, no pan. ";
const T = " Keep the exact flat cartoon style, thick outlines, flat colours, every face exactly as drawn. No new characters, no new objects, no text, no letters, no flowers, no petals, no blood. The sky contains only clouds and what is already drawn, no streaks, no fire shapes in the sky. Every hand has exactly five fingers. Ambient sound only, no music, no voices.";
const SHUT = " Mouths closed the whole time.";
const M = {
 s001: "Main motion: the bright green water spinach leaves in all the beds sway gently in a light breeze, ripple after ripple. Ambient layer: the white clouds drift slowly to the right, the tree leaves behind the wall sway. The small iron door stays shut. No people appear.",
 s001b: "Continue the same scene: the green water spinach leaves keep swaying gently in the breeze. Ambient layer: the white clouds drift slowly, the tree leaves sway. The small iron door stays shut. No people appear.",
 s002: "Main motion: the group walks slowly toward the camera with small calm steps, the commandant gestures politely forward with his open hand." + SHUT + " Ambient layer: the tree leaves sway gently, the clouds drift. Nobody leaves the frame, nobody new appears.",
 s003: "Main motion: the commandant smiles proudly, lifts his cane a little and points it at the vegetable beds, then blinks once." + SHUT + " Ambient layer: the water spinach leaves sway in the breeze, the clouds drift slowly.",
 s004: "Main motion: the man with round glasses slowly pulls the water spinach plant up out of the soil, the roots come free; the commandant behind him stops smiling and frowns, blinking." + SHUT + " Ambient layer: leaves sway gently, a little soil crumbles off.",
 s007: "Main motion: the commandant waves his raised hand dismissively, smiling awkwardly, a sweat drop slides down his temple." + SHUT + " Ambient layer: the tree leaves sway gently, a leaf drifts in the air. The iron door stays shut.",
 s008: "Main motion: the young man calmly unfolds the small sheet of paper in his hands and glances from the paper up to the wall and back down." + SHUT + " Ambient layer: the tree leaves sway gently, the clouds drift slowly. The people in the far background stay still.",
 s013: "Main motion: the small iron door in the wall slowly swings open a little more on its own, the thin dark gap getting wider. Ambient layer: the water spinach leaves sway in the breeze, the clouds drift. No people appear, nothing comes out of the door.",
 s014: "Main motion: the sailing warships rock gently on the water, their sails and ropes move slightly, the small rowing boats glide slowly toward the beach. Ambient layer: small waves roll onto the sand, palm leaves sway, the clouds drift. No people visible.",
 s016: "Main motion: the empty bamboo raft rises and falls on the big blue waves, white foam splashes around it, the torn cloth sail flaps in the wind. Ambient layer: the waves roll continuously, the clouds drift. Nobody on the raft.",
 s022: "Main motion: the guard on the walkway above takes two slow steps along the iron bars, looking down; below the bars, the prisoner sitting on the floor slowly lifts his eyes to follow him and blinks." + SHUT + " Ambient layer: thin dust floats in the light. The bars and walls stay exactly as drawn.",
 s027: "Main motion: the prisoner sitting against the wall breathes slowly, his chest rises and falls, he looks up at the iron bars and blinks once." + SHUT + " Ambient layer: thin pale light flickers softly through the iron grid above, tiny dust specks float down.",
 s032: "Main motion: the young man stands still under the eave and slowly moves only his eyes along the walls and gates, blinking once." + SHUT + " Ambient layer: the rain keeps falling in thin white lines, water drips from the roof edge, small ripples spread in the puddles, the trees sway.",
};
const out = Object.fromEntries(Object.entries(M).map(([k, v]) => [k, H + v + T]));
fs.writeFileSync(new URL("./omni-prompts.json", import.meta.url), JSON.stringify(out, null, 1));
console.log(Object.keys(out).join(" "));
