"""Final assembly: graded 1080p picture + narration + original synthesized music and effects.

  <qwen3 env python> master.py [film ...]      reads local/film/<film>/NNNN.jpg, writes preview/assets/films-voiced
Everything audible except the narration is generated here with numpy, so there is no licensed or sampled audio.
"""
import hashlib, json, math, shutil, subprocess, sys
from pathlib import Path
import numpy as np, soundfile as sf

P = Path(__file__).resolve().parents[1]; REPO = P.parents[1]; WORK = P / 'local/film'
DEST = REPO / 'preview/assets/films-voiced'; VOICE = REPO / 'tools/voice-lab/out/film-sync'; SCRIPT = REPO / 'tools/voice-lab/film-script.json'
FF = next((P / 'local/ffmpeg').glob('*/bin/ffmpeg.exe')); SR = 48000; FPS = 24
POSTER = dict(seq=9.7, num=10.4, ko=4.9, en=10.4, make=6.3)
rng = np.random.default_rng(12)


def env(n, a, d): t = np.arange(n) / SR; return np.minimum(1, t / a) * np.exp(-t / d)
def note(m): return 440 * 2 ** ((m - 69) / 12)


def kalimba(m, dur=1.6, vel=1):
    n = int(SR * dur); t = np.arange(n) / SR; f = note(m)
    return vel * env(n, .003, .42) * (np.sin(2 * np.pi * f * t) + .28 * np.sin(2 * np.pi * 2 * f * t) * np.exp(-t * 5) + .1 * np.sin(2 * np.pi * 5.4 * f * t) * np.exp(-t * 22))


def pluck(m, dur=1.0, vel=1):
    n = int(SR * dur); t = np.arange(n) / SR; f = note(m)
    return vel * env(n, .006, .3) * (np.sin(2 * np.pi * f * t) + .35 * np.sin(4 * np.pi * f * t) * np.exp(-t * 6))


def pad(ms, dur):
    n = int(SR * dur); t = np.arange(n) / SR; w = np.minimum(1, np.minimum(t / .5, (dur - t) / .6)).clip(0)
    return w * sum(np.sin(2 * np.pi * note(m) * t + i) + .5 * np.sin(2 * np.pi * note(m) * 1.003 * t) for i, m in enumerate(ms)) / len(ms)


def lowpass(x, k):
    s = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); return np.fft.irfft(s / (1 + (f / k) ** 4), len(x))


def band(x, lo, hi):
    s = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); return np.fft.irfft(s * (f > lo) / (1 + (f / hi) ** 4), len(x))


def sweep(f0, f1, dur, d): n = int(SR * dur); t = np.arange(n) / SR; f = f0 * (f1 / f0) ** (t / dur); return env(n, .004, d) * np.sin(2 * np.pi * np.cumsum(f) / SR)
def pop(): return sweep(380, 900, .12, .05) * .8
def boing(): n = int(SR * .34); t = np.arange(n) / SR; f = 210 + 330 * t / .34 + 18 * np.sin(2 * np.pi * 17 * t); return env(n, .008, .16) * np.sin(2 * np.pi * np.cumsum(f) / SR) * .6
def land(): return sweep(170, 70, .2, .06) + lowpass(rng.normal(size=int(SR * .2)), 500) * env(int(SR * .2), .002, .03) * .8
def chime():
    out = np.zeros(int(SR * 2.2))
    for i, m in enumerate((79, 84, 88, 91, 96)): x = kalimba(m, 1.6, .5); k = int(SR * .075 * i); out[k:k + len(x)] += x
    return out
def roll(d=1.2): n = int(SR * d); t = np.arange(n) / SR; return lowpass(rng.normal(size=n), 420) * np.sin(np.pi * t / d) * (1 + .4 * np.sin(2 * np.pi * 16 * t)) * 1.6
def step(): return lowpass(rng.normal(size=int(SR * .1)), 900) * env(int(SR * .1), .003, .025)


FX = dict(
    seq=[(1.85, pop, .7), (3.25, boing, .6), (4.12, land, .8), (6.4, pop, .7), (7.35, boing, .6), (8.3, land, .8), (8.7, chime, .7), (9.35, boing, .35), (10.2, boing, .35)],
    num=[(2.75, boing, .4), (3.95, land, .9), (4.05, pop, .5), (6.4, boing, .4), (7.66, land, .9), (7.76, pop, .5), (9.4, chime, .7)],
    ko=[(.35, pop, .7), (3.5, pop, .7), *[(6.75 + i * .13, lambda i=i: kalimba(72 + [0, 2, 4, 7, 9, 12, 14, 16, 19][i], .6, .45), .7) for i in range(9)], (8.3, chime, .55)],
    en=[(4.3, pop, .4), (5.1, pop, .4), (6.45, roll, .6), (6.62, boing, .4), (8.25, pop, .7), (8.4, chime, .6)],
    make=[*[(2.42 + i * .24, step, .7) for i in range(8)], (4.95, boing, .4), (9.0, chime, .6), (11.45, boing, .35)])
MUSIC = dict(seq=(60, 112, 3), num=(65, 104, 5), ko=(62, 84, 8), en=(67, 116, 2), make=(60, 88, 11))


def score(film, dur):
    """Small original music-box tune: I-V-vi-IV harmony, pentatonic melody, closing on the tonic."""
    root, bpm, seed = MUSIC[film]; r = np.random.default_rng(seed); beat = 60 / bpm; n = int(SR * (dur + 3)); L, R = np.zeros(n), np.zeros(n)
    def put(x, at, g, pan=0):
        k = int(at * SR); m = min(len(x), n - k)
        if m > 0: L[k:k + m] += x[:m] * g * (1 - max(0, pan)); R[k:k + m] += x[:m] * g * (1 + min(0, pan))
    chords = [(0, 4, 7), (-5, -1, 2), (-3, 0, 4), (-7, -3, 0)]; scale = [0, 2, 4, 7, 9, 12, 14, 16]; end = dur - 1.9; t = 0; bar = 0; cur = 4
    while t < end - .3:
        c = chords[bar % 4] if t + 4 * beat < end else (0, 4, 7)
        put(pad([root + x for x in c], min(4 * beat + .5, dur - t)), t, .10)
        for b in range(8):
            at = t + b * beat / 2
            if at >= end - .1: break
            if b % 2 == 0: put(pluck(root - 12 + c[(b // 2) % 3], .9), at, .13, -.25)
            if r.random() < (.8 if b % 2 == 0 else .38):
                cur = int(np.clip(cur + r.choice([-2, -1, -1, 1, 1, 2]), 0, 7)); put(kalimba(root + 12 + scale[cur], 1.5, r.uniform(.75, 1)), at, .13, .3 * math.sin(at * 2))
        t += 4 * beat; bar += 1
    for i, x in enumerate((0, 4, 7, 12)): put(kalimba(root + 12 + x, 2, .9), end + i * .07, .15, .15 * i - .2)
    out = np.stack([L, R], 1)[:int(SR * dur)]
    for d, g in ((.031, .16), (.047, .13), (.083, .09)): k = int(d * SR); out[k:] += out[:-k, ::-1] * g     # small room
    return out


def audio(film, dur):
    n = round(dur * SR); v, r = sf.read(str(VOICE / f'{film}-narration.wav')); assert r == 24000
    v = np.interp(np.arange(n) / SR, np.arange(len(v)) / r, v, right=0)
    act = np.convolve(np.abs(v), np.ones(SR // 5) / (SR // 5), 'same'); duck = 1 - .5 * np.clip(act / .03, 0, 1); k = SR // 6; duck = np.convolve(np.pad(duck, k, 'edge'), np.ones(k) / k, 'same')[k:-k]
    m = score(film, dur) * duck[:, None] * .5
    if film == 'make':
        t = np.arange(n) / SR; w = 1 - np.clip((t - 8.3) / 1.2, 0, 1); rain = np.stack([band(rng.normal(size=n), 700, 6500) for _ in range(2)], 1) * .02
        drops = np.zeros(n)
        for at in rng.uniform(0, 8.6, 70): x = sweep(rng.uniform(900, 1700), 500, .05, .012) * rng.uniform(.01, .05); q = int(at * SR); drops[q:q + len(x)] += x[:n - q]
        m += (rain + drops[:, None]) * (w * (.35 + .65 * duck))[:, None]
    for at, f, g in FX[film]:
        x = f() * g * .16; q = int(at * SR); e = min(len(x), n - q); m[q:q + e] += x[:e, None]
    fade = np.ones(n); fade[-int(.35 * SR):] = np.linspace(1, 0, int(.35 * SR)); mix = (v[:, None] + m) * fade[:, None]
    out = WORK / f'{film}-mix.wav'; sf.write(str(out), mix / max(1, np.abs(mix).max() / .98), SR, subtype='PCM_24'); return out


def ff(*a):
    r = subprocess.run([str(FF), '-hide_banner', '-loglevel', 'error', '-y', *map(str, a)], capture_output=True, text=True)
    if r.returncode: raise SystemExit(r.stderr)


def loud(path):
    r = subprocess.run([str(FF), '-hide_banner', '-i', str(path), '-af', 'loudnorm=I=-18:TP=-1.5:LRA=11:print_format=json', '-f', 'null', '-'], capture_output=True, text=True)
    return json.JSONDecoder().raw_decode(r.stderr[r.stderr.rfind('{'):])[0]


GRADE = 'eq=contrast=1.09:saturation=1.16:gamma=1.02,unsharp=5:5:0.25'
TV = 'scale=in_range=full:out_range=tv:in_color_matrix=bt601:out_color_matrix=bt709:flags=accurate_rnd+full_chroma_int,format=yuv420p,setparams=range=tv:color_primaries=bt709:color_trc=bt709:colorspace=bt709'  # JPEG frames are full range; players expect broadcast range


def main():
    man = json.loads((DEST / 'manifest.json').read_text(encoding='utf8')); spec = json.loads(SCRIPT.read_text(encoding='utf8')); man['release'] = spec['release']
    films = sys.argv[1:] or list(man['films'])
    for film in films:
        dur = man['films'][film]['duration']; n = round(dur * FPS); src = WORK / film; missing = [i for i in range(n) if not (src / f'{i:04d}.jpg').exists()]
        if missing: raise SystemExit(f'{film}: {len(missing)} frames missing, first {missing[:5]}')
        mix = audio(film, dur); l = loud(mix); gain = -18 - float(l['input_i'])
        ff('-framerate', FPS, '-i', src / '%04d.jpg', '-i', mix, '-frames:v', n, '-vf', GRADE + ',' + TV, '-af', f'volume={gain:.2f}dB,alimiter=limit=0.8:level=false', '-c:v', 'libx264', '-preset', 'slow', '-crf', '22', '-maxrate', '8M', '-bufsize', '12M', '-tune', 'animation',
           '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-g', 48, '-ar', SR, '-c:a', 'aac', '-b:a', '160k', '-t', dur, '-movflags', '+faststart', DEST / f'{film}.mp4')
        ff('-i', src / f'{round(POSTER[film] * FPS):04d}.jpg', '-vf', GRADE + ',scale=1280:720', '-c:v', 'libwebp', '-quality', '86', DEST / f'{film}.webp')
        man['films'][film]['loudness'] = l; man['films'][film]['sha256'] = hashlib.sha256((DEST / f'{film}.mp4').read_bytes()).hexdigest()
        print(film, 'gain', round(gain, 1), 'dB', round((DEST / f'{film}.mp4').stat().st_size / 1e6, 1), 'MB', flush=True)
    (DEST / 'manifest.json').write_text(json.dumps(man, ensure_ascii=False, indent=2), encoding='utf8')
    (DEST / 'manifest.js').write_text('window.__FOCUS_VOICED=' + json.dumps(man, ensure_ascii=False) + ';\n', encoding='utf8')


if __name__ == '__main__':
    main()
