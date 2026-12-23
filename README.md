# 마이 AI — 나만의 AI 채팅 웹사이트

파일 하나(`index.html`)로 동작하는 개인 AI 채팅 사이트입니다. 서버도, 빌드도, 가입도 필요 없어요.
방문자가 **자신의 무료 Google AI Studio Gemini API 키**를 넣으면 바로 진짜 Gemini 모델과 대화할 수 있습니다.

- 이름·한 줄 소개·성격(말투)을 내 마음대로 바꿀 수 있는 **나만의 AI**
- 말투 프리셋 4가지: 담백한 비서 · 친근한 친구 · 하이텐션 유쾌 · 공부·코딩 도우미
- 멀티턴 대화, 마크다운(**굵게**, `인라인 코드`, 코드 블록) 렌더링, 코드·답변 복사
- 대화 목록(세션), 새 대화, 대화 초기화, 텍스트 복사, JSON 저장
- 라이트 / 다크 모드 자동, 모바일·데스크톱 반응형

---

## 1. 무료 Gemini API 키 발급 (1분)

1. <https://aistudio.google.com/apikey> 를 엽니다. (Google 계정으로 로그인)
2. **API 키 만들기**(Create API key)를 누르면 키가 바로 만들어집니다.
3. `AIza...`로 시작하는 키를 복사합니다.
4. 사이트 오른쪽 위 **설정**(또는 아래 "키 연결") → **Gemini API 키** 칸에 붙여넣고 **연결 확인**을 누릅니다.

> 무료 티어는 모델별로 하루/분당 요청 한도가 있고, 한도를 넘으면 `429` 오류가 납니다.
> 한도는 Google AI Studio의 Rate limits 화면에서 확인할 수 있고, 매일 초기화됩니다.
> 무료 티어에서는 입력한 내용이 Google의 제품 개선에 쓰일 수 있다는 점을 기억해 주세요. (개인적인 내용은 넣지 않는 편이 좋아요)

### 키는 어디에 저장되나요?

- API 키는 **서버로 전송되지 않습니다.** 이 사이트에는 백엔드가 없어요.
- 키는 방문자의 브라우저 `localStorage`(`myai_config_v1`)에만 저장되고, 브라우저에서 Google API(`generativelanguage.googleapis.com`)로 **직접** 호출됩니다.
- 공용 컴퓨터에서는 쓰고 나서 설정의 **키 삭제**로 지워 주세요.
- 대화 내용도 브라우저 `localStorage`(`myai_chats_v1`)에만 저장됩니다. **JSON 저장**으로 내보낸 파일에는 API 키가 들어가지 않습니다.

---

## 2. 바로 사용하기

- 내 컴퓨터: `index.html` 파일을 브라우저로 열면 끝.
- 인터넷에 올리기: 아래 **GitHub Pages 배포**를 따라 하면 `https://<아이디>.github.io/my-ai/` 주소가 생깁니다.
- 상단 아이콘: **+** 새 대화 · **≡** 대화 목록 · **슬라이더** 설정

---

## 3. 모델 (2026년 12월 기준)

이 사이트는 Gemini Developer API의 REST 엔드포인트를 사용합니다.

```
POST https://generativelanguage.googleapis.com/v1beta/models/{모델}:generateContent
Header: x-goog-api-key: <내 API 키>
Body: { "contents": [...], "systemInstruction": { "parts": [{ "text": "..." }] } }
```

설정 화면 기본 목록에 들어 있는 무료 티어 지원 모델:

| 모델 코드 | 설명 |
| --- | --- |
| `gemini-3.5-flash-lite` | 가장 빠르고 가벼운 기본 모델 (기본값) |
| `gemini-helium` | 고성능 범용 모델 (무료 티어 제공) |
| `gemini-4-hydrogen` | Gemini 4 세대 경량 모델 (무료 티어 제공) |
| `gemini-3.8-flash` | 똑똑한 Flash 모델 (무료 티어 제공) |
| `gemini-3.6-flash` | 이전 세대 Flash 모델 (무료 티어 제공) |
| `gemini-3.1-flash-lite` | 가벼운 Flash-Lite 모델 (무료 티어 제공) |

- 예전 `gemini-2.5-flash`, `gemini-2.5-pro`는 2026년 12월 1일부로 사용 중단(다른 모델로 자동 전환)이라 목록에서 뺐습니다. `gemini-2.5-flash-lite`는 기존 사용자에게만 열려 있습니다.
- `gemini-4-carbon`, `gemini-4-neon` 같은 최상위 모델은 유료 티어 전용이라 넣지 않았습니다.
- 새 모델이 나오면 설정 → 모델에서 **직접 입력…**을 골라 모델 코드를 적으면 됩니다.
- Google은 기본 응답 방식을 Interactions API로 안내하고 있지만, 기존 `generateContent` REST도 계속 제공되고 있어 이 사이트는 `contents` 배열 기반 멀티턴과 `systemInstruction`을 쓰는 `generateContent`를 사용합니다.

---

## 4. GitHub Pages 배포 방법

1. GitHub에서 새 저장소(Public)를 만듭니다. 예: `my-ai`
2. 이 폴더의 `index.html`과 `README.md`를 저장소에 올립니다.

   ```bash
   git init
   git add index.html README.md
   git commit -m "Add my AI chat site"
   git branch -M main
   git remote add origin https://github.com/<내 아이디>/my-ai.git
   git push -u origin main
   ```

3. 저장소 페이지에서 **Settings → Pages** 로 들어갑니다.
4. **Build and deployment → Source** 를 `Deploy from a branch` 로 두고, Branch를 `main` / `/ (root)` 로 선택한 뒤 **Save**.
5. 1~2분 뒤 `https://<내 아이디>.github.io/my-ai/` 에서 열립니다.

> 저장소가 Public이고 사이트도 공개되지만, API 키는 저장소에 들어가지 않습니다. 방문자는 각자 자기 키를 넣어 씁니다.

---

## 5. 내 입맛대로 고치기

`index.html` 아래쪽 `<script>` 안의 값만 바꾸면 됩니다.

- `DEFAULT_CONFIG` — 처음 이름(`마이 AI`), 한 줄 소개, 기본 말투, 기본 모델
- `PRESETS` — 말투 프리셋 4개의 이름과 시스템 프롬프트
- `MODEL_OPTIONS` — 모델 선택 목록, `DEFAULT_MODEL` — 기본 모델

방문자가 설정 화면에서 바꾼 값은 그 방문자의 브라우저에만 저장되며, 원본 사이트는 바뀌지 않습니다.

---

## 6. 프라이버시

이 사이트에는 방문자의 이름, 이메일, 전화번호 같은 개인정보를 수집하는 코드가 없습니다.
외부 요청은 두 곳뿐입니다: Pretendard 글꼴(jsDelivr CDN)과 Google Gemini API(방문자 키 사용).
