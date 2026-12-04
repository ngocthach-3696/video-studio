import fs from "node:fs";
// Omni 1.2 Flash prompts, episode 1950 (2026-12-03, user approved 10 clips: "ok làm đi, xong r render lun")
const H = "Animate this exact flat 2D cartoon illustration. The first frame must be identical to the attached image: same framing, same size and position of every character and object, no reframing, no crop, no zoom. Locked-off static camera the whole time, no zoom, no pan. ";
const T = " Keep the exact flat cartoon style, thick outlines, flat colours, every face exactly as drawn, mouths closed. No new characters, no new objects, no text, no letters, no Chinese characters, no flowers, no petals, no blood. The sky contains only clouds and what is already drawn, no streaks. Ambient sound only, no music, no voices.";
const M = {
 s001: "Main motion: the three fighters seen from behind on the hilltop breathe slowly, the one in the middle turns his head a little toward the town below and back. Ambient layer: the river around the town flows slowly, thin mist drifts between the limestone peaks, grass sways gently.",
 s002: "Main motion: the two hands slowly turn the big hand-wheel of the field gun a quarter turn, the gears turn with it and the long gun barrel tilts up a tiny bit. Each hand has exactly five fingers the whole time. Ambient layer: grass on the slope sways gently, clouds drift slowly.",
 s003: "Main motion: thin grey smoke rises slowly from the chimneys of the village houses below the small stone fort. Ambient layer: soft clouds and mist drift slowly past the limestone peaks behind the fort, trees sway gently. Nobody moves inside the fort.",
 s005: "Main motion: the long column of tiny soldiers far below moves slowly forward along the winding road at the bottom of the gorge. Ambient layer: mist drifts slowly along the cliffs, leaves at the edge of the frame sway gently. Nobody leaves the road, no new people.",
 s006: "Main motion: the line of prisoners in khaki with their hands raised walks forward slowly with small steps, keeping their hands up; the Vietnamese guard in front stands still holding his rifle, blinks. Ambient layer: jungle leaves sway gently. Nobody walks out of the frame, no new people, no shooting.",
 s008: "Main motion: the old man with the white goatee slowly folds his raised fingers down one by one, counting, and blinks calmly, mouth closed. His hand has exactly five fingers the whole time. Ambient layer: the oil lamp flame on the table flickers softly, its warm light trembles on the bamboo wall.",
 s009: "Main motion: the glow around the fourth finger pulses softly brighter and dimmer, the small light rays around it shimmer; the hand stays still with exactly five fingers. Ambient layer: the small oil lamp flame in the background flickers.",
 s017: "Main motion: the many white parachutes in the sky drift slowly down toward the fort, swaying a little. Ambient layer: thin smoke rises from the fort, the fighters in the foreground breathe and shift slightly, trees sway gently. No new parachutes appear from nowhere.",
 s022: "Main motion: the man sitting awake on the floor hugging his knees blinks slowly and breathes, mouth closed; the men lying asleep behind him breathe gently. Ambient layer: rain water drips slowly through the holes in the broken roof, the lantern flame flickers, its light trembles on the floor.",
 s023: "Main motion: the man lying on the hilltop slowly raises his binoculars a little and looks through them toward the town, mouth closed. Ambient layer: the river around the town flows slowly, evening clouds drift, grass sways gently.",
};
const out = Object.fromEntries(Object.entries(M).map(([k, v]) => [k, H + v + T]));
fs.writeFileSync("omni-prompts.json", JSON.stringify(out, null, 1));
console.log(Object.keys(out).join(" "));
