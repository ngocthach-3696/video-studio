// usage: node thumbnail/mk-prompts.mjs -> thumbnail/nen-prompts.json (3 cover backgrounds, Flow, episode 1942)
import fs from "node:fs";
const src = fs.readFileSync(new URL("../../build-project.mjs", import.meta.url), "utf8");
const get = (k) => JSON.parse(src.match(new RegExp(`^const ${k} = (".*");$`, "m"))[1]);
const [STYLE, CAST, RESPECT, END, NOTEBOOK] = ["STYLE", "CAST", "RESPECT", "END", "NOTEBOOK"].map(get);
const COVER = "This is a COVER image: the TOP 45% of the image must be EMPTY plain very dark night sky or a plain very dark wall (almost black, deep navy-black), with NO objects, no stars, no moon, no peaks, no branches, no details at all, so text can be placed there; it blends softly into the scene below. The BOTTOM 55% holds the scene with the main character LARGE, seen from the waist up, his head starting just below the middle of the image, face turned toward the viewer. ";
const SC = {
  bia1: `Night in a grey stone prison cell in Guangxi: the thin man with the dark-grey goatee in his indigo shirt sits on straw by a small barred window, ${NOTEBOOK} open on his knee and a short pencil in his hand; he looks up from the page toward the viewer with calm, bright eyes; a beam of flat white moonlight falls through the bars onto him and the notebook.`,
  bia2: `Night in a prison cell: the thin man with the dark-grey goatee in his indigo shirt stands holding ${NOTEBOOK} closed against his chest with both hands, a quiet confident half-smile, looking at the viewer; behind him the dark wooden cell door with a small barred window where flat white moonlight shines in; his wrists show faint marks of a rope, no chains.`,
  bia3: `Dusk on a misty mountain top just after his release: the thin man with the dark-grey goatee in his indigo shirt leans on a bamboo walking stick, ${NOTEBOOK} in his other hand, looking calmly toward the viewer; around him flat white clouds hugging dark green peaks below, the last warm orange light on his face.`,
};
const out = Object.entries(SC).map(([id, s]) => ({ id, refs: ["ref-style-2.jpg", "ref-bac-1942.jpg"], prompt: STYLE + CAST + COVER + s + RESPECT + END }));
fs.writeFileSync(new URL("nen-prompts.json", import.meta.url), JSON.stringify(out, null, 1));
console.log(out.map((o) => o.id + " " + o.prompt.length).join("\n"));
