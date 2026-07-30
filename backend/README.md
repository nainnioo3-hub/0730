# WithPic - Backend (Supabase Edge Function)

Gemini API 키를 안전하게 보관하고 호출하는 서버 코드입니다. **터미널/CLI 없이 Supabase 대시보드에서만** 배포합니다.

## 배포 방법 (대시보드에서 클릭만 하면 됨)

1. Supabase 대시보드 접속 → 좌측 메뉴 **Edge Functions** 클릭
2. **Functions** 탭 → "새 함수 만들기(Create a new function)" 클릭
3. 함수 이름을 `match-photo` 로 입력
4. 코드 입력창에 이 폴더의 [match-photo/index.ts](match-photo/index.ts) 내용을 그대로 복사해서 붙여넣기
5. **Deploy** 버튼 클릭 → 끝

## Secret 등록 (이미 완료함)

**Secrets** 탭에서 아래 값이 등록되어 있어야 합니다.

| Name | Value |
|---|---|
| `GEMINI_API_KEY` | 발급받은 Gemini API 키 |

## 이 폴더에 있는 `.env` 파일은?

`backend/.env`는 배포에 쓰이는 파일이 아니라, 나중에 키 값을 참고하기 위한 개인 메모용 파일입니다. 실제로 함수가 사용하는 키는 위 Secrets 탭에 등록한 값입니다.

## 하는 일

프론트엔드가 보내주는 기준 얼굴 사진 2장 + 검사할 사진 1장을 받아서, Gemini에게 "이 사진에 두 사람이 모두 나왔는지"를 물어보고 `{ included: true/false }` 형태로 응답합니다.
