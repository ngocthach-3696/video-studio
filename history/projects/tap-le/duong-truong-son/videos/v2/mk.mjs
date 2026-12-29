// node mk.mjs -> omni-prompts.json : 10 clip Omni 1.2 Flash (4 s): 8 đầu + 1 giữa (s062) + 1 cuối (s098)
import fs from "fs";
const A = "Animate this exact flat 2D cartoon illustration. The first frame must be identical to the attached image: same framing, same size and position of every character and object, no reframing, no crop, no zoom out. Locked-off static camera the whole time, no zoom, no pan. ";
const Z = " Keep the exact flat cartoon style, thick outlines, flat colours, every face exactly as drawn. Any lettering already on a sign stays perfectly still and unchanged. No new characters, no new objects, no new text, no flowers, no petals, no blood. The sky contains only what is already drawn, no streaks. Every hand has exactly five fingers. Ambient sound only, no music, no voices.";
const P = {
  s001: "Main motion: the thin leaf-like antenna twigs of the metal plant tremble slightly and the small white sound waves around them pulse softly. Ambient layer: the ferns sway a little, the stars twinkle. Nobody appears.",
  s002: "Main motion: the row of orange explosions in the gorge flares and flickers and thick dark smoke rolls slowly upward. Ambient layer: the three bombers glide very slowly forward. The cliffs stay still. Nobody appears.",
  s003: "Main motion: grey smoke rises slowly from the round craters and drifts over the empty road. Ambient layer: small embers glow on the burnt branches. The road stays completely EMPTY, no vehicle and no person ever appears.",
  s004: "Main motion: the big owl on the branch blinks once with its big round eyes and tilts its head a little. Ambient layer: the thin smoke column rises slowly. The owl does not fly away. Nobody appears.",
  s005: "Main motion: the two small tape reels of the old recorder turn steadily and the white sound waves pulse out of the speaker. Ambient layer: the ferns sway a little, thin smoke rises behind. Nobody appears.",
  s006: "Main motion: the left soldier keeps one finger at his lips and winks once; the right soldier blinks and nods very slightly with his smile exactly as drawn, he does not speak. The small tape reel turns. Ambient layer: the fern leaves sway a little. Both stay squatting.",
  s008: "Main motion: the thin dark tubes and the small green parachutes sink slowly down toward the jungle. Ambient layer: the propellers of the plane spin, the fern leaves sway a little. The plane keeps its size. Nobody appears.",
  s009: "Main motion: the long line of leaf-covered trucks rolls slowly forward along the winding road, wheels turning, small dust behind them. Ambient layer: the clouds drift slowly. The craters and hills stay still.",
  s062: "Main motion: the truck rolls slowly toward the viewer, wheels turning, the leaves on it shake; the young driver keeps his happy laughing face exactly as drawn. Ambient layer: sunbeams shimmer between the leaves.",
  s098: "Main motion: the red truck drives slowly away along the winding road, wheels turning, getting a little smaller. Ambient layer: thin incense smoke rises at the stone memorial, soft clouds drift, the white sound waves of the horn pulse gently.",
};
fs.writeFileSync(new URL("./omni-prompts.json", import.meta.url), JSON.stringify(Object.fromEntries(Object.entries(P).map(([k, v]) => [k, A + v + Z])), null, 1));
