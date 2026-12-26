// node mk.mjs -> omni-prompts.json : 10 clip Omni 1.2 Flash (4 s): 8 đầu + 1 giữa (s054) + 1 cuối (s088)
import fs from "fs";
const A = "Animate this exact flat 2D cartoon illustration. The first frame must be identical to the attached image: same framing, same size and position of every character and object, no reframing, no crop, no zoom out. Locked-off static camera the whole time, no zoom, no pan. ";
const Z = " Keep the exact flat cartoon style, thick outlines, flat colours, every face exactly as drawn. Any lettering already on a sign stays perfectly still and unchanged. No new characters, no new objects, no new text, no flowers, no petals, no blood. The sky contains only what is already drawn, no streaks. Every hand has exactly five fingers. Ambient sound only, no music, no voices.";
const P = {
  s001: "Main motion: the hanging lamp swings very slowly and its cone of light glides softly over the two old missiles. Ambient layer: fine dust floats down in the light. Nobody appears. The missiles stay perfectly still.",
  s002: "Main motion: the old mechanic, seen from behind, slowly scratches his head with small finger movements and then stops. Ambient layer: the canvas edges sway a little, dust floats in the light. He does not turn around.",
  s003: "Main motion: the missile climbs steadily along its own direction on its bright flame and slowly gets smaller. Ambient layer: the white smoke and dust roll outward. The soldiers stay crouched with their hands on their ears.",
  s004: "Main motion: the two burning bombers keep sinking slowly along their curved paths, flames flicker, black smoke trails grow behind them. The land below stays still. No explosion, no parachutes.",
  s005: "Main motion: the huge bomber glides very slowly straight toward the viewer, staying the same size in the frame, wings flexing slightly. Ambient layer: the small white clouds drift past below.",
  s006: "Main motion: the dense white stripes and snow on the round green radar screen flicker and roll. The young officer blinks once, a sweat drop slides down his cheek. His slightly open mouth stays exactly as drawn, he does not speak.",
  s008: "Main motion: the enormous white fog slowly billows, and the faint dark shadow of the giant aircraft glides slowly inside it. The soldier seen from behind stands still. The missile stays still.",
  s009: "Main motion: the fires flicker and the dark smoke columns rise slowly over the city. Ambient layer: the searchlight beams swing slowly, small white bursts twinkle. Nobody appears.",
  s054: "Main motion: the old missile rises out of its launcher on the big orange flame, white smoke rolls over the earth ring. The second missile stays perfectly still on its launcher. Nobody appears.",
  s088: "Main motion: the warm lights shimmer and ripple softly on the lake water. Ambient layer: the stars twinkle, the leaves sway a little. The couple on the bench stays still, seen from behind.",
};
fs.writeFileSync(new URL("./omni-prompts.json", import.meta.url), JSON.stringify(Object.fromEntries(Object.entries(P).map(([k, v]) => [k, A + v + Z])), null, 1));
