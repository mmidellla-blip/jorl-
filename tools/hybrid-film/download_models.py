"""Download only official Comfy-Org Wan 2.2 5B files; resume partial files."""
import pathlib, urllib.request, time
ROOT = pathlib.Path(__file__).resolve().parent / 'local' / 'ComfyUI'
FILES = {
 'diffusion_models/wan2.2_ti2v_5B_fp16.safetensors': 'split_files/diffusion_models/wan2.2_ti2v_5B_fp16.safetensors',
 'text_encoders/umt5_xxl_fp8_e4m3fn_scaled.safetensors': 'split_files/text_encoders/umt5_xxl_fp8_e4m3fn_scaled.safetensors',
 'vae/wan2.2_vae.safetensors': 'split_files/vae/wan2.2_vae.safetensors',
}
for dest, remote in FILES.items():
    path = ROOT / 'models' / dest
    path.parent.mkdir(parents=True, exist_ok=True)
    partial = path.with_suffix('.partial')
    if path.exists():
        print('Already downloaded:', path.name, flush=True)
        continue
    url = 'https://huggingface.co/Comfy-Org/Wan_2.2_ComfyUI_Repackaged/resolve/main/' + remote
    start = partial.stat().st_size if partial.exists() else 0
    request = urllib.request.Request(url, headers={'Range': f'bytes={start}-'})
    with urllib.request.urlopen(request, timeout=60) as response:
        if response.status != 206:
            start = 0
        expected = int(response.headers['Content-Length']) + start
        print(path.name, 'total bytes', expected, 'resume', start, flush=True)
        with partial.open('ab' if start else 'wb') as output:
            count = start
            last = time.monotonic()
            while chunk := response.read(8 * 1024 * 1024):
                output.write(chunk)
                count += len(chunk)
                if time.monotonic() - last > 15:
                    print(path.name, round(count / expected * 100, 1), '%', flush=True)
                    last = time.monotonic()
    if partial.stat().st_size != expected:
        raise RuntimeError('Incomplete download: ' + str(path))
    partial.rename(path)
    print('Complete:', path.name, flush=True)
