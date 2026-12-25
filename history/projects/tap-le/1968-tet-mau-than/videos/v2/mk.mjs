// node mk.mjs -> omni-prompts.json : 10 clip Omni 1.2 Flash (4 s): 8 đầu + 1 giữa (s053) + 1 cuối (s092)
import fs from "fs";
const A = "Animate this exact flat 2D cartoon illustration. The first frame must be identical to the attached image: same framing, same size and position of every character and object, no reframing, no crop, no zoom out. Locked-off static camera the whole time, no zoom, no pan. ";
const Z = " Keep the exact flat cartoon style, thick outlines, flat colours, every face exactly as drawn. Any lettering already on a sign stays perfectly still and unchanged. No new characters, no new objects, no new text, no flowers, no petals, no blood. The sky contains only what is already drawn, no streaks. Every hand has exactly five fingers. Ambient sound only, no music, no voices.";
const P = {
  s001: "Main motion: white steam rises softly from the big pot and the customers at the tables eat slowly. Ambient layer: the cyclo and the scooters roll forward very slowly along the street, the leaves sway, the clouds drift. Mouths of passers-by closed.",
  s002: "Main motion: the three soldiers slurp their noodles with chopsticks in small calm movements, one of them nods happily. Ambient layer: steam rises from the bowls and from the big pot behind. The owner in the background stands holding the bowl and blinks once.",
  s003: "Main motion: one man slowly slides his pointing finger a short way along the lines of the plan, the others follow it with their eyes and blink. Mouths closed the whole time. Ambient layer: the hanging lamp sways very slightly and its light moves softly.",
  s004: "Main motion: the many men lying on the floor breathe slowly, a few of them blink, one turns his eyes to the side. Nobody gets up. Mouths closed the whole time. Ambient layer: the hanging lamp sways very slightly.",
  s005: "Main motion: thick white steam rises from the big pot and drifts upward in front of the open shop. Ambient layer: the clouds drift slowly. Nobody appears. The big signboard stays perfectly still.",
  s007: "Main motion: the two red signal flares climb slowly higher in the night sky, glowing and leaving thin red trails. Ambient layer: the paper lanterns sway gently, a few windows flicker. Only the two flares already drawn, no other fireworks.",
  s008: "Main motion: the group of men keeps running away from the viewer toward the bright gate, all seen from the back, steady small running steps, getting slightly smaller. Ambient layer: their long shadows move with them, the street lamps glow. Nobody turns around.",
  s009: "Main motion: the tall black king slowly tilts further and falls over onto the chess board with a small bounce, then lies still. The small wooden pawn stands completely still. Nothing else moves.",
  s053: "Main motion: grey dust and small puffs of smoke drift slowly out of the jagged hole in the wall, two small pieces of brick roll down and stop. Ambient layer: a few lit windows flicker, the leaves tremble. Nobody appears.",
  s092: "Main motion: soft white steam rises and curls from the bowl of pho. Ambient layer: the morning light glows gently, the leaves outside sway a little. Nobody appears.",
};
fs.writeFileSync(new URL("./omni-prompts.json", import.meta.url), JSON.stringify(Object.fromEntries(Object.entries(P).map(([k, v]) => [k, A + v + Z])), null, 1));
