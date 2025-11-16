# Whisky Diary 설정 가이드

## 1. 환경변수 설정

### 백엔드용 `.env` 파일 생성
프로젝트 루트에 `.env` 파일을 만들고 다음 내용을 추가하세요:

```bash
# Database
DATABASE_URL="your-database-url-here"

# JWT
JWT_SECRET="your-jwt-secret-key-here"

# Google OAuth
GOOGLE_CLIENT_ID="your-google-client-id-here"
GOOGLE_CLIENT_SECRET="your-google-client-secret-here"

# Gemini AI (replaces OpenAI)
GEMINI_API_KEY="your-gemini-api-key-here"

# Server URLs
BACKEND_BASE="http://localhost:4000"
FRONTEND_URL="http://localhost:3000"

# Server Port
PORT=4000
```

### 프론트엔드용 `.env.local` 파일 생성
프로젝트 루트에 `.env.local` 파일을 만들고 다음 내용을 추가하세요:

```bash
# Frontend API Base URL
NEXT_PUBLIC_API_BASE="http://localhost:4000"
```

## 2. Google OAuth 설정

Google Cloud Console에서 다음을 설정해야 합니다:

1. Google Cloud Console > APIs & Services > Credentials
2. OAuth 2.0 클라이언트 ID 편집
3. "승인된 리디렉션 URI"에 추가:
   ```
   http://localhost:4000/auth/google/callback
   ```

## 3. 데이터베이스 설정

```bash
# Prisma 클라이언트 생성
npx prisma generate

# 데이터베이스 마이그레이션 (필요시)
npx prisma migrate dev --name init

# Prisma Studio로 데이터베이스 확인 (선택사항)
npx prisma studio
```

## 4. 실행

### 백엔드 서버 실행
```bash
npm run server
```
서버가 http://localhost:4000 에서 실행됩니다.

### 프론트엔드 실행
새 터미널에서:
```bash
npm run dev
```
Next.js 앱이 http://localhost:3000 에서 실행됩니다.

## 5. 테스트용 샘플 데이터

Prisma Studio에서 직접 추가하거나, 다음 SQL을 Supabase에서 실행:

```sql
INSERT INTO "Whisky" ("nameKo", "nameEn", "category", "distillery") VALUES
('글렌피딕 12년', 'Glenfiddich 12 Year Old', '싱글 몰트', '글렌피딕'),
('맥켈란 12년', 'The Macallan 12 Year Old', '싱글 몰트', '맥켈란'),
('발베니 더블우드 12년', 'The Balvenie DoubleWood 12 Year Old', '싱글 몰트', '발베니'),
('글렌리벳 12년', 'The Glenlivet 12 Year Old', '싱글 몰트', '글렌리벳'),
('아벨라워 12년', 'Aberlour 12 Year Old', '싱글 몰트', '아벨라워');
```

## 6. 사용법

1. http://localhost:3000 에서 앱 접속
2. Google 로그인으로 인증
3. 위스키 목록에서 검색/조회
4. 시음 기록 추가 (별점, 메모, 사진 등)
5. AI 키워드 요약 기능 확인

## 문제 해결

- **데이터베이스 연결 오류**: DATABASE_URL 확인
- **Google OAuth 오류**: 리디렉션 URI 설정 확인
- **AI 기능 오류**: GEMINI_API_KEY 확인
- **포트 충돌**: PORT 환경변수 변경
