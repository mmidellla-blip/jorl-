"""Run isolated official ComfyUI using the verified existing AMD Python runtime."""
import os, pathlib, runpy, sys
root = pathlib.Path(__file__).resolve().parent / 'local'
comfy = root / 'ComfyUI'
sys.path[:0] = [str(root / 'overrides'), str(comfy)]
os.chdir(comfy)
sys.argv = [str(comfy / 'main.py'), '--listen', '127.0.0.1', '--port', '8189',
            '--disable-auto-launch', '--disable-all-custom-nodes', '--offline',
            '--disable-dynamic-vram', '--disable-fast-disk', '--cache-none', '--disable-async-offload', '--reserve-vram', '1.5',
            '--disable-pinned-memory', '--preview-method', 'none', *sys.argv[1:]]
runpy.run_path(str(comfy / 'main.py'), run_name='__main__')
