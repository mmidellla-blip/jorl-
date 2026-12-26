"""Local, resumable speech generation, transcription checks and synchronized film rendering.

Use the existing qwen3 environment for synth/render, voxcpm for check.
No network or model downloads are required. Original silent films remain intact.
"""
import argparse, gc, hashlib, json, math, os, shutil, subprocess
from pathlib import Path
import numpy as np
import soundfile as sf
from common import LAB, OUT, REPO, load_json, save_json, find_ffmpeg

SCRIPT = load_json(LAB / 'film-script.json')
WORK = OUT / 'film-sync'
DEST = REPO / 'preview/assets/films-voiced'
WORK.mkdir(parents=True, exist_ok=True)


def clips():
    for film, data in SCRIPT['films'].items():
        for k, (at, text, lang) in enumerate(data['cues']):
            key = hashlib.sha256((json.dumps(SCRIPT['narrator'])+lang+text).encode()).hexdigest()[:12]
            yield dict(film=film, index=k, at=at, text=text, lang=lang, key=key)


def synth():
    import engines, post, metrics
    from batch import gate
    narrator = SCRIPT['narrator']
    lock = WORK / 'reference/qwen'
    lock.mkdir(parents=True, exist_ok=True)
    src = OUT / 'design/qwen' / narrator['character'] / f"cand{narrator['candidate']}"
    for ext in ('.wav','.json'):
        shutil.copyfile(src.with_suffix(ext), lock / (narrator['character']+ext))
    os.environ['VL_LOCK_DIR'] = str(lock.parent)
    engine = engines.make('qwen')
    for c in clips():
        f = WORK / (c['key']+'.wav')
        if f.exists() and f.with_suffix('.json').exists():
            continue
        for attempt in range(4):
            w, sr = engine.speak(narrator['character'], c['text'], c['lang'], attempt=attempt)
            y = post.process(w, sr)
            m = metrics.analyze(y, sr, c['text'])
            reason = gate(m, c['text'], c['lang'])
            if reason is None:
                sf.write(str(f), y, sr, subtype='PCM_24')
                save_json(f.with_suffix('.json'), dict(**c, metrics=m, attempt=attempt))
                print(json.dumps(dict(film=c['film'], text=c['text'], duration=len(y)/sr), ensure_ascii=False), flush=True)
                break
        else:
            raise RuntimeError(f"No usable narration: {c['text']}: {reason}")


def check():
    from asr_eval import ASR, score
    asr = ASR()
    for c in clips():
        f = WORK / (c['key']+'.wav')
        meta = load_json(f.with_suffix('.json'))
        digest = hashlib.sha256(f.read_bytes()).hexdigest()
        if meta.get('asr',{}).get('sha256') != digest:
            hyp = asr(f, c['lang'])
            meta['asr'] = dict(hyp=hyp, cer=score(c['text'], hyp, c['lang']), sha256=digest)
            save_json(f.with_suffix('.json'),meta)
        print(json.dumps(dict(text=c['text'], **meta['asr']),ensure_ascii=False),flush=True)


def run(args):
    p = subprocess.run([find_ffmpeg(), '-hide_banner','-loglevel','error','-y',*args], capture_output=True, text=True)
    if p.returncode:
        raise RuntimeError(p.stderr)


def render():
    DEST.mkdir(parents=True, exist_ok=True)
    result = dict(release=SCRIPT['release'], narrator=SCRIPT['narrator'], films={})
    allclips = list(clips())
    for film, data in SCRIPT['films'].items():
        source = REPO / 'preview/assets/films-3d' / (film+'.mp4')
        rows = [c for c in allclips if c['film']==film]
        segments, caption, start_frame = [], [], 0
        sr = 24000
        audio = []
        for k, c in enumerate(rows):
            wav = WORK / (c['key']+'.wav')
            meta = load_json(wav.with_suffix('.json'))
            qa = meta.get('asr',{})
            if qa.get('sha256') != hashlib.sha256(wav.read_bytes()).hexdigest() or qa.get('cer',1) > .2:
                raise RuntimeError(f"Transcription review required: {c['text']}: {qa}")
            w, rate = sf.read(str(wav),dtype='float32')
            assert rate==sr
            # Keep each original chapter's speed; hold its last frame if speech needs more time.
            first = round(c['at']*24)
            end = round((rows[k+1]['at'] if k+1<len(rows) else data['duration'])*24)
            original_frames = end-first
            frames = max(original_frames, math.ceil((len(w)/sr+.22)*24))
            segment = WORK / f'{film}-{k}.mp4'
            # Establish the whole scene, move closer to the learning action, then give it space.
            # Crops remain mild enough to preserve the characters' hands, faces and target objects.
            shot_zooms={'seq':[1,1.06,1.10,1.06,1.02], 'num':[1,1.10,1.12,1.02],
                        'ko':[1,1.12,1.08,1.02], 'en':[1,1.06,1.12,1.02],
                        'make':[1,1.05,1.08,1.02,1.02]}
            z=shot_zooms[film][k]
            camera=f"zoompan=z='{z}+0.012*on/{max(1,original_frames-1)}':x='iw*0.52-iw/zoom/2':y='ih*0.52-ih/zoom/2':d=1:s=1280x720:fps=24"
            filt = f'trim=start_frame={first}:end_frame={end},setpts=PTS-STARTPTS,{camera},tpad=stop_mode=clone:stop_duration={(frames-original_frames)/24:.8f}'
            run(['-i',str(source),'-vf',filt,'-frames:v',str(frames),'-an','-c:v','libx264','-preset','fast','-crf','19','-pix_fmt','yuv420p',str(segment)])
            segments.append(segment)
            padded = np.zeros(frames*1000,dtype='float32') # 24000 Hz / 24 fps = 1000 samples/frame
            padded[:len(w)]=w
            audio.append(padded)
            caption.append(dict(start=start_frame/24, end=(start_frame+frames)/24, text=c['text'],lang=c['lang'],speech_end=start_frame/24+len(w)/sr,source_start=first/24,cer=qa['cer']))
            start_frame += frames
        listing=WORK/(film+'.ffconcat')
        listing.write_text('\n'.join("file '"+str(p).replace('\\','/').replace("'","'\\''")+"'" for p in segments),encoding='utf8')
        track=WORK/(film+'-narration.wav')
        sf.write(str(track),np.concatenate(audio),sr,subtype='PCM_24')
        final=DEST/(film+'.mp4')
        # Speech mastering uses one measured gain for each whole film, with no pitch shifting.
        analysis = subprocess.run([find_ffmpeg(),'-hide_banner','-i',str(track),'-af','highpass=f=70,loudnorm=I=-18:TP=-1.5:LRA=7:print_format=json','-f','null','-'],capture_output=True,text=True)
        if analysis.returncode:
            raise RuntimeError(analysis.stderr)
        loudness=json.JSONDecoder().raw_decode(analysis.stderr[analysis.stderr.rfind('{'):])[0]
        master='highpass=f=70,loudnorm=I=-18:TP=-1.5:LRA=7:linear=true:measured_I='+loudness['input_i']+':measured_TP='+loudness['input_tp']+':measured_LRA='+loudness['input_lra']+':measured_thresh='+loudness['input_thresh']+':offset='+loudness['target_offset']
        run(['-f','concat','-safe','0','-i',str(listing),'-i',str(track),'-map','0:v:0','-map','1:a:0','-vf','fps=24','-frames:v',str(start_frame),'-c:v','libx264','-preset','fast','-crf','18','-pix_fmt','yuv420p','-video_track_timescale','24000','-af',master,'-ar','48000','-c:a','aac','-b:a','160k','-movflags','+faststart',str(final)])
        shutil.copyfile(source.with_suffix('.webp'),final.with_suffix('.webp'))
        result['films'][film]=dict(duration=start_frame/24, cues=caption, loudness=loudness, sha256=hashlib.sha256(final.read_bytes()).hexdigest())
        def stamp(sec):
            ms=round(sec*1000)
            return f'{ms//3600000:02}:{ms//60000%60:02}:{ms//1000%60:02}.{ms%1000:03}'
        (DEST/(film+'.vtt')).write_text('WEBVTT\n\n'+'\n\n'.join(stamp(c['start'])+' --> '+stamp(c['end'])+'\n'+c['text'] for c in caption)+'\n',encoding='utf8')
        print(f"Rendered {film}: {start_frame/24:.3f}s, {len(caption)} aligned cues",flush=True)
    save_json(DEST/'manifest.json',result)
    (DEST/'manifest.js').write_text('window.__FOCUS_VOICED='+json.dumps(result,ensure_ascii=False)+';\n',encoding='utf8')


if __name__=='__main__':
    parser=argparse.ArgumentParser()
    parser.add_argument('stage',choices=['synth','check','render'])
    args=parser.parse_args()
    {'synth':synth,'check':check,'render':render}[args.stage]()
