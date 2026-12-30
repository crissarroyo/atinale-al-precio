import ncnn,numpy as np,cv2
class Warp(ncnn.Layer):
    def __init__(s): ncnn.Layer.__init__(s); s.one_blob_only=False
    def forward(s,bi,bo,opt):
        im=np.array(bi[0]); fl=np.array(bi[1]); c,h,w=im.shape
        gx,gy=np.meshgrid(np.arange(w,dtype=np.float32),np.arange(h,dtype=np.float32))
        mx=np.clip(gx+fl[0],0,w-1);my=np.clip(gy+fl[1],0,h-1)
        o=np.stack([cv2.remap(im[k],mx,my,cv2.INTER_LINEAR) for k in range(c)])
        bo[0].clone_from(ncnn.Mat(np.ascontiguousarray(o)),opt.blob_allocator)
        return -100 if bo[0].empty() else 0
_L=[]
def crea(): l=Warp(); _L.append(l); return l
def destr(l): 
    for i in range(len(_L)):
        if _L[i]==l: del _L[i]; break
def red(d='/tmp/rife/models/rife-v4.6',th=4):
    n=ncnn.Net(); n.opt.use_vulkan_compute=False; n.opt.num_threads=th; n.opt.use_fp16_packed=False;n.opt.use_fp16_storage=False;n.opt.use_fp16_arithmetic=False
    n.register_custom_layer('rife.Warp',crea,destr)
    assert n.load_param(d+'/flownet.param')==0; assert n.load_model(d+'/flownet.bin')==0
    return n
def flujo(n,a,b,t=.5):
    "a,b: HxWx3 float 0..1. Devuelve flujo 4xHxW, mascara HxW, medio"
    h,w=a.shape[:2];H=(h+63)//64*64;W=(w+63)//64*64
    P=lambda i:np.ascontiguousarray(np.pad(i,((0,H-h),(0,W-w),(0,0)),mode='edge').transpose(2,0,1).astype(np.float32))
    ex=n.create_extractor(); A=P(a);B=P(b);T=np.full((1,H,W),t,np.float32)
    ex.input('in0',ncnn.Mat(A));ex.input('in1',ncnn.Mat(B));ex.input('in2',ncnn.Mat(T))
    r,f=ex.extract('327');r2,m=ex.extract('332');r3,o=ex.extract('out0')
    f=np.array(f)[:,:h,:w];m=np.array(m);m=m[0] if m.ndim==3 else m
    return f,m[:h,:w],np.array(o)[:,:h,:w].transpose(1,2,0)
