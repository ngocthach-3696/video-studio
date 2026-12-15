2026-12-15 the user installed the official HyperFrames skills (`hyperframes`, `hyperframes-cli`, `hyperframes-registry`, `media-use`, `reverse-any-video`, `style-sampling`, CLI 0.10.46, in ~/.claude/skills) and said: "từ giờ các tập sau, hãy ứng dụng skill hyperfram mới vào cho các video sau này nhé".

**Why:** they want richer graphic shots than still images + Ken Burns; the history engine (FFmpeg, history/src) itself does not use HyperFrames.
**How to apply:** for every history episode from Địa đạo Củ Chi onwards (user corrected 2026-12-15: "ý tôi là hãy áp dụng cho các video địa đạo củ chi trở về sau"; Củ Chi, Côn Đảo and all later ones), plan a few HyperFrames shots, rendered locally as 9:16 mp4 and plugged in like an AI clip (scene `video`):
- animated map routes (main use): dashed route drawn progressively, icon riding the tip (ship/banner), pulsing target ring, several arrows (brick red = invaders, indigo = Vietnamese forces); replaces the unfinished `layers.py` extras;
- 1–2 number/infographic shots per episode (counter, size comparison, a sketch map drawing itself);
- a channel intro/end card only if the user asks.
Keep the flat cartoon look (same palette, Alegreya SC for text); no subtitles/captions, no glitch/grain/flashy transitions (camera.py already does punch/whip/black), no HeyGen voice/music (vibi + the fixed track stay), no `reverse-any-video`/`style-sampling` copying of reference videos. Show the user test frames of the first shot of each kind. Old HyperFrames 0.4.34 in news/ and compare/ stays for /create-news-video and /create-video. The skill sends a HeyGen "usage note": ask the user once whether to allow it. See [[history-video-style-prefs]], [[camera-moves]].

2026-12-16: the finished Củ Chi video stays WITHOUT HyperFrames (user: "thôi để tập kia rồi làm lun"); Côn Đảo (tap-le/nha-tu-con-dao) is the first episode to use it.

2026-12-16 text rule for HyperFrames shots (user: "size chữ chưa ổn, chữ to chữ nho"): ALL CAPS (Alegreya SC small caps look like mixed sizes), only 2 sizes across all shots of an episode (title 80 at y=300, label 56; Noto Sans digits 73/51 to match cap height), no giant numbers. Generator template: history/projects/tap-le/nha-tu-con-dao/hyperframes/make-scenes.py.
