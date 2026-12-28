#!/usr/bin/env python3
'''Join a reviewed silent Wan intro to a complete original Blender lesson.
No external service, model login or upload is performed by this script.
It produces a staging file+cue sheet only; no deployment or automatic approval.
'''
import argparse,json,pathlib,subprocess,sys,tempfile,shutil
P=pathlib.Path(__file__).resolve().parent
spec=json.loads((P/'shots.json').read_text(encoding='utf-8'))
def probe(p):
 return json.loads(subprocess.check_output(['ffprobe','-v','error','-show_streams','-show_format','-of','json',str(p)],text=True))
def video(x):return next((s for s in x['streams'] if s['codec_type']=='video'),{})
def run(args):subprocess.run(args,check=True)
def main():
 p=argparse.ArgumentParser();p.add_argument('subject',choices=spec['subjects']);p.add_argument('--intro',required=True,type=pathlib.Path);p.add_argument('--base',required=True,type=pathlib.Path);p.add_argument('--out',required=True,type=pathlib.Path);p.add_argument('--reviewed',action='store_true',help='Confirm the real Wan clip passed identity, artifact and rights review');p.add_argument('--review-only',action='store_true',help='Assemble a real Wan clip for local review without production approval');p.add_argument('--test-fixture',action='store_true',help='Verify pipeline with a non-Wan test fixture; labels result TEST ONLY');a=p.parse_args()
 if sum([a.reviewed,a.review_only,a.test_fixture])!=1:p.error('Select exactly --reviewed, --review-only, or --test-fixture.')
 if a.intro.resolve()==a.base.resolve():p.error('Intro and base must be separate inputs.')
 if a.out.resolve() in [a.intro.resolve(),a.base.resolve()]:p.error('Output cannot overwrite input.')
 intro=probe(a.intro);base=probe(a.base);duration=spec['subjects'][a.subject]['duration'];intro_sec=spec['intro_seconds'];v=video(base);iv=video(intro)
 if not iv or float(intro['format']['duration'])<intro_sec-.03:p.error('Intro must contain at least two seconds of valid video.')
 if not v or (v.get('width'),v.get('height'))!=(1280,720) or abs(float(base['format']['duration'])-duration)>.08:p.error('Base must be the expected V18 720p full lesson.')
 # Both inputs are independently normalized and stripped of all audio. The complete lesson is preserved; no AI-generated learning answer is trusted.
 a.out.parent.mkdir(parents=True,exist_ok=True)
 with tempfile.TemporaryDirectory() as d:
  d=pathlib.Path(d);intro_mp4=d/'intro.mp4';base_mp4=d/'base.mp4';manifest=d/'concat.txt';norm='scale=1280:720:force_original_aspect_ratio=increase,crop=1280:720,setsar=1,fps=24,format=yuv420p'
  for source,target,length in [(a.intro,intro_mp4,intro_sec),(a.base,base_mp4,duration)]:
   run(['ffmpeg','-v','error','-y','-i',str(source),'-map','0:v:0','-an','-vf',norm,'-t',str(length),'-frames:v',str(round(length*24)),'-c:v','libx264','-preset','fast','-crf','21','-movflags','+faststart',str(target)])
  manifest.write_text("file 'intro.mp4'\nfile 'base.mp4'\n")
  run(['ffmpeg','-v','error','-y','-f','concat','-safe','0','-i',str(manifest),'-c','copy','-an','-movflags','+faststart',str(a.out)])
 info=probe(a.out);outv=video(info);expected=duration+intro_sec;assert outv['width']==1280 and outv['height']==720 and outv['avg_frame_rate']=='24/1';assert abs(float(info['format']['duration'])-expected)<.07;assert int(outv['nb_frames'])==round(expected*24);assert not any(s['codec_type']=='audio' for s in info['streams'])
 cues=[[0,spec['subjects'][a.subject]['cues'][0][1]]]+[[round(t+intro_sec,3),text] for t,text in spec['subjects'][a.subject]['cues']]
 metadata={'id':a.subject,'duration':expected,'intro_seconds':intro_sec,'source':'TEST FIXTURE — DO NOT PUBLISH' if a.test_fixture else ('Wan intro + original V18 Blender lesson — LOCAL REVIEW ONLY' if a.review_only else 'Reviewed Wan intro + original V18 Blender lesson'),'production_eligible':bool(a.reviewed),'cues':cues}
 a.out.with_suffix('.json').write_text(json.dumps(metadata,ensure_ascii=False,indent=2)+'\n',encoding='utf-8');print(json.dumps(metadata,ensure_ascii=False))
if __name__=='__main__':main()
