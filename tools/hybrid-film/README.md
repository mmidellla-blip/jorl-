# 우리 집 놀이터 · Wan + Blender 제작 준비

현재 공개된 V18의 5편은 직접 모델링한 Blender 3D 영상입니다. 여기에 Wan 2.2의 짧은 자연스러운 캐릭터 연기 컷을 결합하는 파이프라인입니다. **실제 Wan 생성 결과는 아직 없습니다.** 무인 무료 ZeroGPU 요청이 오류로 종료되어 GPU 실행 가능 환경 또는 인증된 무료 계정이 필요합니다. 준비된 도구는 새 영상을 생성하거나 외부 서비스에 전송하지 않습니다.

## 1. 무료 생성 환경
- 로컬 ComfyUI + [Wan2.2 TI2V 5B](https://docs.comfy.org/tutorials/video/wan/wan2_2): PC GPU와 사용 가능한 VRAM 및 드라이버를 먼저 확인하세요. 공식 안내의 8GB VRAM offloading은 일반적인 예이며 AMD 모델별 호환·속도는 실측이 필요합니다. GPU 확인은 `gpu-check.ps1`(읽기 전용). 공식 5B 템플릿 사용, 이미지 입력 활성화.
- [Wan2.2 이미지→영상 모델](https://huggingface.co/Wan-AI/Wan2.2-I2V-A14B-Diffusers): Apache 2.0. [무료 ZeroGPU 데모](https://huggingface.co/spaces/zerogpu-aoti/wan2-2-fp8da-aoti-faster)는 무료 계정 사용량 제한이 있으며, 인증 없는 API 호출은 실패했습니다. 가입/인증 또는 결제는 이 도구에서 수행하지 않습니다. 외부 서비스 약관 및 모델 권리 확인 후 상용 소재를 사용하세요.

## 2. 5개 장면 프롬프트
`shots.json`의 각 과목 reference 링크(이미 공개한 V18 대표 이미지)와 `prompt`, `negative_prompt`를 사용합니다. 2.2초 정도의 무음 연기 컷을 생성하고 캐릭터 외형, 팔다리 수, 소품·수량·글자 왜곡과 프레임 일관성을 확인합니다. 불합격이면 공개하지 않습니다. 이미지나 아이 가족 정보는 새로 업로드하지 않습니다.

## 3. 영상 결합 및 확인
- 공개 V18의 해당 과목 `base` 링크에서 원본 MP4를 가져옵니다.
- 실제 검토·사용 권한 확인을 마친 Wan 파일과 결합합니다. ffmpeg·ffprobe 및 Python 3이 필요합니다. 명령 예시:

```
python assemble.py seq --intro seq-wan.mp4 --base seq-v18.mp4 --out staging/seq.mp4 --reviewed
```

- 2초 AI 연기 컷 뒤에 정확한 기존 Blender 시범 전체를 연결합니다. 720p·24fps·H.264·무음, 총 길이와 오디오 스트림 부재를 검증하고 자막 시점 JSON을 따로 생성합니다. 원본 3D 영상은 변경하지 않습니다. 새로 생성한 파일은 직접 눈으로 확인한 뒤 별도로 승인하여 배포합니다.
- `--test-fixture`는 실제 생성이 불가능할 때 파이프라인만 검증하는 기능이며, 결과를 TEST FIXTURE로 표기합니다. 실제 AI 영상인 것처럼 공개하지 않습니다.
