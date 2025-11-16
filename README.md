Whisky Diary
=============

개요
----
Whisky Diary는 시음 기록을 남기고, AI(Gemini 2.0 Flash)를 통해 취향 기반 위스키 추천과 위스키 상세 검색을 제공하는 웹 앱입니다.

주요 기능
--------
- Google OAuth 로그인 (JWT 발급)
- 시음 기록 CRUD (평점, 메모, 장소, 프로파일)
- 위스키 데이터 탐색 (현재 120+종 등록)
- AI 추천: 선택한 기록을 바탕으로 유사 위스키 추천
- AI 요약: 시음 노트에서 핵심 키워드 5개 추출
- AI 검색: 대시보드에서 위스키명 검색 → 상세 정보 프롬프트 응답

기술 스택
--------
- Frontend: Next.js 14, React 18, Tailwind
- Backend: Express, Passport (Google OAuth), JWT
- DB/ORM: Prisma + SQLite (로컬 dev.db)
- AI: @google/generative-ai (Gemini 2.0 Flash)

로컬 실행
--------
1) 의존성 설치

```bash
npm install
```

2) 환경변수 설정 (.env, .env.local는 커밋 금지)

```bash
# .env (백엔드)
PORT=4000
JWT_SECRET=your-secret
GEMINI_API_KEY=your-gemini-key
BACKEND_BASE=http://localhost:4000
FRONTEND_URL=http://localhost:3000
DATABASE_URL="file:./prisma/dev.db"

# .env.local (프론트엔드)
NEXT_PUBLIC_API_BASE=http://localhost:4000
```

3) Prisma 준비

```bash
npx prisma migrate dev --name init_sqlite
```

4) 서버 실행

```bash
npm run server   # 백엔드 http://localhost:4000
npm run dev      # 프론트엔드 http://localhost:3000
```

주요 엔드포인트
--------------
- AI
  - POST `/api/ai/summarize` { note }
  - POST `/api/ai/recommend` { prompt }
  - POST `/api/ai/whisky-info` { whiskyName }  ← 대시보드 검색
- 위스키
  - GET `/api/whiskies`
  - GET `/api/whiskies/search?q=...`
  - GET `/api/whiskies/:id`
- 로그(인증)
  - GET/POST `/api/logs`
  - PUT/DELETE `/api/logs/:id`
- 인증
  - GET `/auth/google`
  - GET `/auth/google/callback`

배포/깃헙
--------
처음 커밋/푸시는 아래 절차로 진행합니다.

```bash
git init
git add .
git commit -m "chore: initial commit (remove secrets, add AI features)"
git branch -M main
git remote add origin <YOUR_GITHUB_REPO_URL>
git push -u origin main
```

보안
----
- `.env`, `.env.local`, `prisma/dev.db` 및 빌드 산출물은 `.gitignore`에 포함되어 있습니다.
- API 키는 절대 커밋하지 마세요. 로컬 환경변수로만 주입하세요.


