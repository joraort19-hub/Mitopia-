import cv2,numpy as np
from PIL import Image
def halo(m2):
    pad = 34
    m = cv2.copyMakeBorder(m2, pad, pad, pad, pad, cv2.BORDER_CONSTANT, 0)
    m = cv2.GaussianBlur(m, (5,5), 0); m = (m > 127).astype(np.uint8)*255
    dil = cv2.dilate(m, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (23,23)))
    glow = np.clip(cv2.GaussianBlur(dil.astype(np.float32), (0,0), 9) / 255.0 * 1.25, 0, 1)
    inside = m.astype(np.float32)/255.0
    linea = (cv2.dilate(m, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (11,11))).astype(np.float32)/255.0) * (1-inside)
    a = np.clip(np.maximum(glow*(1-inside)*0.95, linea) + inside*0.1, 0, 1)
    col = np.zeros(m.shape+(3,), np.float32); col[:] = (255, 214, 92)
    col = col*(1-linea[...,None]) + np.array([255, 252, 228], np.float32)*linea[...,None]
    col = col*(1-inside[...,None]) + np.array([255, 255, 240], np.float32)*inside[...,None]
    im = Image.fromarray(np.dstack([col, a*255]).clip(0,255).astype(np.uint8), 'RGBA')
    return im.resize((im.width//2, im.height//2), Image.LANCZOS), pad//2
