import sys,os,time,gc,numpy as np,onnxruntime as ort
from PIL import Image
sal='/tmp/w/seg/m';os.makedirs(sal,exist_ok=True)
so=ort.SessionOptions();so.enable_cpu_mem_arena=False;so.enable_mem_pattern=False;so.intra_op_num_threads=4
S=ort.InferenceSession('/root/.u2net/birefnet-general.onnx',so,providers=['CPUExecutionProvider']);inn=S.get_inputs()[0].name;t=time.time()
for f in sys.argv[1:]:
    n=os.path.basename(f).rsplit('.',1)[0];o=f'{sal}/{n}.png'
    if os.path.exists(o):continue
    I=Image.open(f).convert('RGB')
    a=np.asarray(I.resize((1024,1024),Image.LANCZOS)).astype(np.float32)/255
    a=((a-[.485,.456,.406])/[.229,.224,.225]).astype(np.float32).transpose(2,0,1)[None]
    r=S.run(None,{inn:a})[-1];r=1/(1+np.exp(-r[0,0]))
    Image.fromarray((r*255).astype(np.uint8)).resize(I.size,Image.LANCZOS).save(o);print(n,I.size,round(time.time()-t),flush=True);gc.collect()
