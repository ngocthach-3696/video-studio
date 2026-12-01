# usage: python -I mk-nen-s069.py X0 Y0 CW OFF -> nen-s069-zoom.jpg (1080x1920): crop of s069 around Bac, pushed down OFF px, sky fading into black
import sys, cv2, numpy as np
x0, y0, cw, off = map(int, sys.argv[1:5])
im = cv2.imread('nen-s069-sach.png')  # from images/_goc-chua-giam (uncompressed), sparkle removed, sat 0.85
ch = min(int(cw * 16 / 9), im.shape[0] - y0)
crop = cv2.resize(im[y0:y0 + ch, x0:x0 + cw], (1080, 1920), interpolation=cv2.INTER_LANCZOS4)
out = np.zeros((1920, 1080, 3), np.float32); part = crop[:1920 - off].astype(np.float32)
a = np.clip((np.arange(1920 - off) - 0) / 380.0, 0, 1) ** 1.5  # fade over the first 380 px
out[off:] = part * a[:, None, None]
cv2.imwrite('nen-s069-zoom.jpg', out.astype(np.uint8), [cv2.IMWRITE_JPEG_QUALITY, 95])
