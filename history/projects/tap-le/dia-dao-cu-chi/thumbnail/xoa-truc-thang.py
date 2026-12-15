# nen-s010.jpg -> nen-s010-sach.jpg: lấp trực thăng bên trái (nằm sau chữ) bằng cột trời sạch x=530
import cv2, numpy as np
im=cv2.imread('nen-s010.jpg'); sky=np.median(im[:,520:540],axis=1)
for x0,x1,y0,y1 in ((0,500,330,556),(225,500,556,592)): im[y0:y1,x0:x1]=sky[y0:y1,None]
cv2.imwrite('nen-s010-sach.jpg',im,[cv2.IMWRITE_JPEG_QUALITY,95])
