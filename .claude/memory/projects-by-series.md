---
name: projects-by-series
description: history/projects is grouped into series folders projects/<series>/<slug>; new episodes go into their series folder
metadata:
  type: project
---

2026-12-02 the user asked to group the episode folders by series ("trong folder project, nên gom các tập lại 1 series"). Layout of history/projects/:
- `nguoc-dong-tram-nam/` (1858, 1867, 1885, 1905) + SERIES.md (series plan, was history/series/nguoc-dong-tram-nam.md)
- `ho-chi-minh/` (1911, 1931, 1941, 1942, 1945) + nghien-cuu.md (was history/series/ho-chi-minh/)
- `vo-nguyen-giap/` (1944 …)
- `tap-le/` stand-alone episodes (mua-do-thanh-co-1972)
history/series/ no longer exists.

**Why:** the user wants the projects folder organised by series.
**How to apply:** create a new episode at history/projects/<series>/<slug>/ (new series = new folder, kebab-case name without diacritics); all paths in project.json/scripts are `projects/<series>/<slug>/…` relative to history/, and episode scripts reach history/ with one extra `../`. Engine commands: `node src/make.mjs projects/<series>/<slug>`. See [[video-studio]].
