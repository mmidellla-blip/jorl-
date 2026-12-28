"""Execute official ComfyUI nodes in three processes to limit Windows commit use.

Run with the verified AMD portable Python: encode, sample, decode.
No replacement model, custom node, remote inference, or paid API is used.
"""
import gc, json, os, pathlib, sys, time
P = pathlib.Path(__file__).resolve().parent
L = P / 'local'
stage = sys.argv[1]
sys.path[:0] = [str(L / 'overrides'), str(L / 'ComfyUI')]
os.chdir(L / 'ComfyUI')
sys.argv = ['staged', '--gpu-only', '--disable-dynamic-vram', '--disable-async-offload', '--disable-pinned-memory', '--preview-method', 'none']
import comfy.options
comfy.options.enable_args_parsing()
import torch, nodes
from comfy_extras.nodes_wan import Wan22ImageToVideoLatent
from comfy_extras.nodes_model_advanced import ModelSamplingSD3
import comfy.model_management as mm
spec = json.loads((P / 'shots.json').read_text(encoding='utf8'))
start = time.monotonic()
print('STAGE', stage, flush=True)
with torch.inference_mode():
    if stage == 'encode':
        clip = nodes.CLIPLoader().load_clip('umt5_xxl_fp8_e4m3fn_scaled.safetensors', 'wan', 'default')[0]
        positive = nodes.CLIPTextEncode().encode(clip, spec['subjects']['seq']['prompt'])[0]
        negative = nodes.CLIPTextEncode().encode(clip, spec['negative_prompt'])[0]
        for conditioning in (positive, negative):
            for item in conditioning: item[0] = item[0].cpu()
        torch.save({'positive':positive, 'negative':negative}, L / 'conditioning.pt')
        del clip
        mm.unload_all_models(); gc.collect(); mm.soft_empty_cache()
        vae = nodes.VAELoader().load_vae('wan2.2_vae.safetensors')[0]
        image = nodes.LoadImage().load_image('seq.webp')[0]
        latent = Wan22ImageToVideoLatent.execute(vae,832,480,53,1,image)[0]
        torch.save({k:v.cpu() if isinstance(v,torch.Tensor) else v for k,v in latent.items()},L/'input-latent.pt')
    elif stage == 'sample':
        data = torch.load(L/'conditioning.pt', weights_only=True)
        latent = torch.load(L/'input-latent.pt', weights_only=True)
        model = nodes.UNETLoader().load_unet('wan2.2_ti2v_5B_fp16.safetensors','default')[0]
        model = ModelSamplingSD3().patch(model,8.0)[0]
        result = nodes.KSampler().sample(model,20261225,20,5.0,'uni_pc','simple',data['positive'],data['negative'],latent,1.0)[0]
        torch.save({k:v.cpu() if isinstance(v,torch.Tensor) else v for k,v in result.items()},L/'output-latent.pt')
    elif stage == 'decode':
        import av, numpy as np
        latent = torch.load(L/'output-latent.pt',weights_only=True)
        vae = nodes.VAELoader().load_vae('wan2.2_vae.safetensors')[0]
        frames = nodes.VAEDecode().decode(vae,latent)[0].cpu().numpy()
        out=L/'review'; out.mkdir(exist_ok=True)
        with av.open(str(out/'seq-wan.mp4'),'w') as container:
            stream=container.add_stream('libx264',rate=24)
            stream.width=832; stream.height=480; stream.pix_fmt='yuv420p'; stream.options={'crf':'18'}
            for frame in frames:
                vf=av.VideoFrame.from_ndarray(np.clip(frame*255,0,255).astype('uint8'),format='rgb24')
                for packet in stream.encode(vf): container.mux(packet)
            for packet in stream.encode(): container.mux(packet)
        print('SAVED',len(frames),'frames',flush=True)
    else:
        raise ValueError(stage)
elapsed = time.monotonic()-start
(L / f'{stage}-timing.json').write_text(json.dumps({'stage':stage,'seconds':elapsed}),encoding='utf8')
print('DONE',stage,round(elapsed,2),'seconds',flush=True)
