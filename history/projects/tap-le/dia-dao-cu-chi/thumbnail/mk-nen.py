# usage: python -I mk-nen.py sNNN OFF -> nen-sNNN.jpg (1080x1920): full scene frame (from images/_goc-chua-giam, 1.4x like the video),
# Gemini marks inpainted, saturation x0.85, pushed down OFF px, top fading into black
import sys, cv2, numpy as np
sid, off = sys.argv[1], int(sys.argv[2])
im = cv2.imread(f'../images/_goc-chua-giam/{sid}.png'); h, w = im.shape[:2]
mask = np.zeros((h, w), np.uint8)
cv2.circle(mask, (int(w * .831), int(h * .906)), int(w * .036), 255, -1)
cv2.ellipse(mask, (int(w * .928), int(h * .964)), (int(w * .042), int(h * .015)), 0, 0, 360, 255, -1)
im = cv2.inpaint(im, mask, 7, cv2.INPAINT_TELEA)
hsv = cv2.cvtColor(im, cv2.COLOR_BGR2HSV).astype(np.float32); hsv[..., 1] *= .85
im = cv2.cvtColor(hsv.astype(np.uint8), cv2.COLOR_HSV2BGR)
big = cv2.resize(im, (1080, round(h * 1080 / w)), interpolation=cv2.INTER_LANCZOS4).astype(np.float32)
out = np.zeros((1920, 1080, 3), np.float32); part = big[:1920 - off]
a = np.clip(np.arange(len(part)) / 380.0, 0, 1) ** 1.5
out[off:off + len(part)] = part * a[:, None, None]
cv2.imwrite(f'nen-{sid}.jpg', out.astype(np.uint8), [cv2.IMWRITE_JPEG_QUALITY, 95])
print(f'nen-{sid}.jpg')
