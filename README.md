# WithPic

사진 폴더에서 '나'와 '친구'가 함께 나온 사진만 AI(Gemini)로 자동 골라주는 웹앱

## 폴더 구조

```
withpic/
├── frontend/   # Next.js 웹앱 (Vercel에 배포)
└── backend/    # Supabase Edge Function 코드 (Supabase 대시보드에 붙여넣어 배포)
```

- **frontend**: 사용자가 실제로 보는 화면. 기준 얼굴 사진 선택 → 폴더 선택 → 결과 확인/공유
- **backend**: Gemini API 키를 안전하게 보관하고 호출하는 서버 코드. Supabase Edge Function으로 동작

## 시작하기

1. **frontend 실행**: [frontend/README.md](frontend/README.md) 참고
2. **backend 배포**: [backend/README.md](backend/README.md) 참고 (터미널/CLI 없이 Supabase 대시보드에서 진행)

## 환경변수 요약

| 파일 | 용도 | 넣을 값 |
|---|---|---|
| `frontend/.env.local` | 프론트엔드가 Supabase에 접속 | Supabase 프로젝트 URL, anon(publishable) key |
| Supabase 대시보드 → Edge Functions → Secrets | Gemini API 호출 | `GEMINI_API_KEY` |

두 값 모두 git에는 올라가지 않습니다 (`.gitignore`에서 `.env*` 전체 차단).

## 테스트 방법

`샘플테스트` 폴더에 아이돌 사진 여러 장(그룹 사진 포함)을 넣어두고, 그 폴더를 "전체 사진 폴더"로 선택해 필터링이 잘 되는지 확인합니다. 실제 개인 사진 없이도 오탐/미탐, 공유 기능까지 반복 테스트할 수 있습니다.
