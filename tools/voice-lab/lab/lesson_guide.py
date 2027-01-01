"""과목 수업 안내 음성: 대사 목록 -> 친구별 녹음 -> 받아쓰기 확인 -> preview/assets/voice/guide/

저장소 루트에서:
  node preview/tests/lesson-guide.test.cjs --script > tools/voice-lab/out/lesson-guide/script.json
  python tools/voice-lab/vl.py qwen   lesson_guide.py synth      # --takes 4 로 다시 실행하면 불합격한 줄만 후보 추가
  python tools/voice-lab/vl.py voxcpm lesson_guide.py check      # 받아쓰기로 가장 정확한 후보 선택
  python tools/voice-lab/vl.py qwen   lesson_guide.py apply --release 20261228-guide1
"""
import argparse, json, re
import soundfile as sf
from common import OUT, REPO, line_id, load_json, save_json

WORK = OUT / 'lesson-guide'
DEST = REPO / 'preview/assets/voice/guide'
KO = 'ko-KR'
# 짧게 하나만 합성하면 소리가 흐려지는 말은 두 번 말한다
SPOKEN = {'바': '바, 바.', '열하나': '열하나, 열하나.', '스물': '스물, 스물.'}


def rows():
    for r in load_json(WORK / 'script.json'):
        spoken = SPOKEN.get(r['text'], r['text'])
        yield dict(r, spoken=spoken, id=line_id(KO, r['host'] + '|' + spoken))


def key(text):                                         # app.js 의 audioKey 와 같은 규칙
    return re.sub(r'\s+', ' ', re.sub('[“”‘’"\'!?.,~]', '', text)).strip().lower()


def heard(text):
    """소리가 같은 표기 차이(예요/에요, 애/에, 사/4, 곰아/고마, 데굴/대굴, 세 개/3개)는 오류로 세지 않는다."""
    for n, word in enumerate('한 두 세 네 다섯 여섯 일곱 여덟 아홉'.split(), 1):
        text = text.replace(f'{n}개', f'{word} 개')
    return text.replace('예요', '에요').replace('4', '사').replace('애', '에').replace('곰아', '고마').replace('대굴', '데굴')


def synth(takes, batch_size=1, codec_cpu=False):
    import engines, post, metrics
    from batch import gate
    eng = engines.make('qwen')
    # 받아쓰기에서 정확했던 줄은 다시 만들지 않는다
    good = {b['id'] for b in load_json(WORK / 'best.json', []) if b['cer'] == 0}
    todo = [r for r in rows() if r['id'] not in good and not (WORK / f"{r['id']}-{takes - 1}.json").exists()]
    if batch_size > 1:
        import torch
        from common import tts_text
        model = eng._clone_model()
        if codec_cpu:
            # ROCm's large convolution batches can be much slower than this CPU codec.
            # Keep speech generation on the GPU and decode one waveform at a time.
            torch.set_num_threads(4)
            codec = model.model.speech_tokenizer
            codec.model.to(device='cpu', dtype=torch.float32)
            codec.device = torch.device('cpu')
            decode = codec.decode
            def decode_serial(encoded):
                if not isinstance(encoded, list) or len(encoded) <= 1:
                    return decode(encoded)
                out, rate = [], None
                for i, item in enumerate(encoded, 1):
                    print('decode', i, '/', len(encoded), flush=True)
                    wavs, rate = decode([item])
                    out.extend(wavs)
                return out, rate
            codec.decode = decode_serial
        # Pad only nearby lengths, and keep every batch in the same narrator's voice.
        todo.sort(key=lambda r: (r['host'], len(r['spoken'])))
        done = 0
        while todo:
            host = todo[0]['host']
            batch = [r for r in todo if r['host'] == host][:batch_size]
            todo = [r for r in todo if r not in batch]
            for k in range(takes):
                pending = [r for r in batch if not (WORK / f"{r['id']}-{k}.json").exists()]
                if not pending:
                    continue
                torch.manual_seed(int(pending[0]['id'], 16) % (2**31 - 1) + k)
                wavs, sr = model.generate_voice_clone(
                    text=[tts_text(r['spoken'], KO) for r in pending], language='Korean',
                    voice_clone_prompt=eng._prompt(host, KO), max_new_tokens=256)
                for r, w in zip(pending, wavs):
                    y = post.process(w, sr)
                    m = metrics.analyze(y, sr, r['spoken'])
                    f = WORK / f"{r['id']}-{k}.wav"
                    sf.write(str(f), y, sr, subtype='PCM_24')
                    save_json(f.with_suffix('.json'), dict(r, take=k, metrics=m, reason=gate(m, r['spoken'], KO)))
            done += len(batch)
            print('batch', done, 'remaining', len(todo), host, flush=True)
        return
    for n, r in enumerate(todo, 1):
        for k in range(takes):
            f = WORK / f"{r['id']}-{k}.wav"
            if f.with_suffix('.json').exists():
                continue
            w, sr = eng.speak(r['host'], r['spoken'], KO, attempt=k)
            y = post.process(w, sr)
            m = metrics.analyze(y, sr, r['spoken'])
            sf.write(str(f), y, sr, subtype='PCM_24')
            save_json(f.with_suffix('.json'), dict(r, take=k, metrics=m, reason=gate(m, r['spoken'], KO)))
        print(n, len(todo), r['host'], r['text'], flush=True)


def check(device=None, preserve_published=False):
    from asr_eval import ASR, score
    # 이미 정확했던 줄은 다시 듣지 않는다
    good = {b['id']: b for b in load_json(WORK / 'best.json', [])
            if b['cer'] == 0 or (preserve_published and b['cer'] <= 0.15 and (DEST / f"{b['id']}.mp3").exists())}
    asr, best = ASR(device), []
    for r in rows():
        if r['id'] in good:
            best.append(good[r['id']])
            continue
        cands = []
        for f in sorted(WORK.glob(f"{r['id']}-*.wav")):
            meta = load_json(f.with_suffix('.json'))
            if meta['reason']:
                continue
            hyp = asr(f, KO)
            if re.search(r'\d', hyp):                       # 숫자로 적으면 열둘/십이를 가릴 수 없어 한글로 다시 받아쓴다
                hyp = asr(f, KO, spelled=True)
            cands.append(dict(r, file=f.name, hyp=hyp, cer=round(score(heard(r['spoken']), heard(hyp), KO), 3), dur=meta['metrics']['dur']))
        b = min(cands, key=lambda c: c['cer']) if cands else dict(r, file=None, cer=9, hyp='')
        best.append(b)
        if b['cer'] > 0:
            print(b['cer'], r['host'], r['text'], '=>', [c['hyp'] for c in cands], flush=True)
    save_json(WORK / 'best.json', best)
    print('lines', len(best), 'exact', sum(b['cer'] == 0 for b in best))


def apply(release, limit):
    import post
    best = load_json(WORK / 'best.json')
    bad = [b for b in best if b['cer'] > limit]
    if bad:
        raise SystemExit('확인이 필요한 줄: ' + json.dumps(bad, ensure_ascii=False, indent=1))
    files = {}
    for b in best:
        w, sr = sf.read(str(WORK / b['file']), dtype='float32')
        post.encode_mp3(w, sr, DEST / f"{b['id']}.mp3", bitrate='64k')
        files[b['host'] + '|' + key(b['text'])] = f"{b['id']}.mp3"
    (DEST / 'manifest.js').write_text('window.__GUIDE_AUDIO=' + json.dumps(dict(release=release, files=files), ensure_ascii=False, indent=1) + ';\n', encoding='utf8', newline='\n')
    print('applied', len(files))


if __name__ == '__main__':
    ap = argparse.ArgumentParser()
    ap.add_argument('mode', choices=['synth', 'check', 'apply'])
    ap.add_argument('--takes', type=int, default=1)
    ap.add_argument('--batch-size', type=int, default=1)
    ap.add_argument('--codec-cpu', action='store_true')
    ap.add_argument('--check-device', choices=['cpu', 'cuda'])
    ap.add_argument('--preserve-published', action='store_true')
    ap.add_argument('--release', default='')
    ap.add_argument('--limit', type=float, default=0.15)
    a = ap.parse_args()
    {'synth': lambda: synth(a.takes, max(1, a.batch_size), a.codec_cpu), 'check': lambda: check(a.check_device, a.preserve_published), 'apply': lambda: apply(a.release, a.limit)}[a.mode]()
