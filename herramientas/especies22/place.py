from PIL import Image
BOX=(-20,-28,240,224)  # x0,y0,w,h en coords del motor; pie en y=196
def place(im):
    w,h=im.size; s=min(BOX[2]/w,BOX[3]/h); W,H=w*s,h*s
    x=100-W/2; y=BOX[1]+BOX[3]-H
    return x,y,W,H,s
