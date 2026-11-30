# usage: python -I lam-sach.py nen-N-goc.png nen-N-sach.jpg  -> removes the Gemini sparkle (bottom-right) by inpainting, saturation x0.85
import sys, cv2, numpy as np
im = cv2.imread(sys.argv[1]); h, w = im.shape[:2]
# Flow 1K 768x1376: the sparkle always sits at about (638, 1247)
cx, cy = int(w * 0.831), int(h * 0.906)
mask = np.zeros((h, w), np.uint8); cv2.circle(mask, (cx, cy), int(w * 0.036), 255, -1)
out = cv2.inpaint(im, mask, 7, cv2.INPAINT_TELEA)
hsv = cv2.cvtColor(out, cv2.COLOR_BGR2HSV).astype(np.float32); hsv[..., 1] *= 0.85
cv2.imwrite(sys.argv[2], cv2.cvtColor(hsv.astype(np.uint8), cv2.COLOR_HSV2BGR), [cv2.IMWRITE_JPEG_QUALITY, 95])
print(sys.argv[2], w, h, "sparkle at", cx, cy)
