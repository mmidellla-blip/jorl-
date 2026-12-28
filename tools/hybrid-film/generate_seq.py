"""Submit the official native Wan 5B graph to the isolated local ComfyUI."""
import json, pathlib, shutil, urllib.request
P = pathlib.Path(__file__).resolve().parent
local = P / 'local'
source = P.parents[1] / 'preview' / 'assets' / 'films-3d' / 'seq.webp'
shutil.copy2(source, local / 'ComfyUI' / 'input' / 'seq.webp')
spec = json.loads((P / 'shots.json').read_text(encoding='utf8'))
def node(kind, **inputs):
    return {'class_type': kind, 'inputs': inputs}
graph = {
 '37': node('UNETLoader', unet_name='wan2.2_ti2v_5B_fp16.safetensors', weight_dtype='fp8_e4m3fn'),
 '38': node('CLIPLoader', clip_name='umt5_xxl_fp8_e4m3fn_scaled.safetensors', type='wan', device='default'),
 '39': node('VAELoader', vae_name='wan2.2_vae.safetensors'),
 '48': node('ModelSamplingSD3', model=['37',0], shift=8.0),
 '56': node('LoadImage', image='seq.webp'),
 '55': node('Wan22ImageToVideoLatent', vae=['39',0], width=832, height=480, length=53, batch_size=1, start_image=['56',0]),
 '6': node('CLIPTextEncode', clip=['38',0], text=spec['subjects']['seq']['prompt']),
 '7': node('CLIPTextEncode', clip=['38',0], text=spec['negative_prompt']),
 '3': node('KSampler', model=['48',0], positive=['6',0], negative=['7',0], latent_image=['55',0], seed=20261225, steps=20, cfg=5.0, sampler_name='uni_pc', scheduler='simple', denoise=1.0),
 '8': node('VAEDecode', samples=['3',0], vae=['39',0]),
 '57': node('CreateVideo', images=['8',0], fps=24.0),
 '58': node('SaveVideo', video=['57',0], filename_prefix='seq-wan', format={'format':'mp4','codec':{'codec':'h264'}}),
}
(local / 'seq-api.json').write_text(json.dumps(graph,ensure_ascii=False,indent=2),encoding='utf8')
ui=json.loads((local/'official-workflow.json').read_text(encoding='utf8'))
values={37:['wan2.2_ti2v_5B_fp16.safetensors','fp8_e4m3fn'],3:[20261225,'fixed',20,5,'uni_pc','simple',1],55:[832,480,53,1],56:['seq.webp','image'],6:[spec['subjects']['seq']['prompt']],7:[spec['negative_prompt']],58:['seq-wan','mp4','h264']}
for n in ui['nodes']:
    if n['id'] in values: n['widgets_values']=values[n['id']]
    if n['id']==56: n['mode']=0
(local/'seq-workflow.json').write_text(json.dumps(ui,ensure_ascii=False,indent=2),encoding='utf8')
request=urllib.request.Request('http://127.0.0.1:8189/api/prompt',data=json.dumps({'prompt':graph,'extra_data':{'extra_pnginfo':{'workflow':ui}}}).encode(),headers={'Content-Type':'application/json'})
try:
    with urllib.request.urlopen(request) as response: result=json.load(response)
except urllib.error.HTTPError as exc:
    print(exc.read().decode()); raise
(local/'submission.json').write_text(json.dumps(result,indent=2),encoding='utf8')
print(json.dumps(result))
