# WithPic - Frontend

Next.js로 만든 WithPic 웹앱 화면입니다.

## 실행 방법

```bash
npm install
npm run dev
```

브라우저에서 http://localhost:3000 접속

## 실행 전 필요한 것

`.env.local` 파일에 아래 두 값이 채워져 있어야 합니다 (`.env.local.example` 참고).

```
NEXT_PUBLIC_SUPABASE_URL=본인 Supabase 프로젝트 URL
NEXT_PUBLIC_SUPABASE_ANON_KEY=본인 Supabase anon(publishable) key
```

이 값들은 Supabase 대시보드 → Project Settings → API 에서 확인할 수 있습니다.

## 주요 파일

| 파일 | 역할 |
|---|---|
| `src/app/page.js` | 메인 화면 (기준 얼굴 선택 → 폴더 선택 → 결과 → 공유/다운로드) |
| `src/lib/supabaseClient.js` | Supabase 연결 설정 |
| `src/lib/image.js` | 사진을 서버로 보내기 전 리사이즈(용량 축소) 처리 |

백엔드(Gemini 호출) 코드는 이 폴더가 아니라 `../backend`에 있습니다.

## 왜 `App.jsx`가 없나요? (Next.js vs 일반 React 구조)

Next.js(App Router)는 CRA/Vite 같은 일반 React 프로젝트와 파일 구조가 달라서, `App.jsx` 같은 단일 진입점이 없습니다.

| 일반 React (CRA/Vite) | Next.js (이 프로젝트) | 역할 |
|---|---|---|
| `src/App.jsx` | **`src/app/page.js`** | 실제 화면 내용 (앱 로직 전부 여기) |
| `src/index.js` | `src/app/layout.js` | 전체를 감싸는 뼈대(공통 head, body 등) |
| `src/` 폴더 (필수) | `src/` 폴더 (선택) | Next.js는 `src/` 없이 `app/`을 프로젝트 루트에 바로 두는 방식도 지원함 |

즉 "메인 파일"을 찾으신다면 **`src/app/page.js`** 입니다. 처음엔 `src/` 없이(`app/`을 루트에 바로 두는 방식) 만들었다가, 이후 CRA/Vite에 익숙한 구조에 맞춰 `src/` 폴더 안으로 옮겼습니다 — 폴더 위치만 바뀌었을 뿐 `app/page.js`가 메인 화면이라는 사실 자체는 동일합니다.
