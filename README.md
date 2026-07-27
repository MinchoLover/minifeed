# MiniFeed

MiniFeed는 별도 Spring Boot 백엔드의 게시물 API를 Next.js 서버 경계에서 읽어
표시하는 모바일 우선 피드다.

`피드 조회 -> 더 보기 -> 게시물 상세 -> 댓글 목록 확인`

## 현재 범위

- Spring API가 정렬하고 페이지를 나눈 게시물을 기존 피드 디자인으로 표시
- API `items`를 기존 UI의 `posts` 모델로 변환
- 백엔드가 발급한 opaque cursor를 해석하거나 수정하지 않고 더 보기 Server
  Action으로 전달
- 작성자, 저장소의 로컬 이미지, 설명, 댓글 수, 최근 댓글을 포함한 피드 카드
- 게시물 상세와 전체 댓글 목록
- loading, empty, error, 404, 환경 설정 누락 상태
- 댓글 작성과 삭제는 인증 API가 생길 때까지 명시적인 읽기 전용 상태

로그인, 인증, 게시글 작성, 댓글 작성·삭제, 이미지 업로드는 현재 지원하지 않는다.
Supabase 관련 코드와 migration은 이전 구현의 참고 자료로 보존하지만 현재 피드와
상세 읽기 경로에서는 사용하지 않는다. 제품 범위의 기준은
[`PROJECT.md`](PROJECT.md)다.

## 구조

프런트엔드와 백엔드는 별도 Git 저장소와 별도 실행 단위를 유지한다.

```text
브라우저
  -> Next.js Server Component / Server Action
  -> Spring Boot REST API
  -> PostgreSQL
```

- 프런트엔드: 이 저장소 (`MinchoLover/minifeed`)
- 백엔드: `MinchoLover/minifeedBE`
- 프런트: Next.js 16 App Router, React 19, TypeScript, Tailwind CSS
- 백엔드: Java 21, Spring Boot 4.1.0, PostgreSQL 17
- 테스트: Vitest, Playwright, ESLint

브라우저는 Spring API를 직접 호출하지 않는다. 최초 피드와 상세는 Server
Component가 읽고, 더 보기는 기존 `loadMoreFeed` Server Action이
`getFeedPage`를 호출한다. 따라서 현재 Spring에 CORS 설정이 없어도 동작하며,
불필요한 Route Handler는 추가하지 않았다.

## 화면 경로

| 경로 | 기능 |
| --- | --- |
| `/` | 최신 피드, 최근 댓글, 백엔드 cursor 기반 더 보기 |
| `/posts/[postId]` | 게시물 전체 정보와 읽기 전용 댓글 목록 |

잘못된 로컬 UUID와 백엔드 404는 route-level not-found 상태로 처리한다. API URL
누락은 설정 안내로, 네트워크·500·잘못된 응답은 일반 오류 화면으로 처리한다.
Spring ProblemDetail의 `detail`이나 내부 응답 본문은 브라우저에 표시하지 않는다.

## 로컬 설정

필수 조건은 Node.js 20 이상, npm, 그리고 별도 백엔드 실행 환경이다.

프런트엔드:

```bash
npm ci
cp .env.example .env.local
npm run dev
```

`.env.local`에는 서버 전용 API 주소를 설정한다.

```dotenv
MINIFEED_API_URL=http://127.0.0.1:8080
```

`MINIFEED_API_URL`에 `NEXT_PUBLIC_` 접두어를 붙이지 않는다. 이 값은
`server-only` 모듈에서만 읽으며 브라우저 번들에 포함하지 않는다. 기존
`NEXT_PUBLIC_SUPABASE_*` 예시는 참고 파일과 starter 인증 경로 보존을 위해
`.env.example`에 남아 있지만 MiniFeed 읽기에는 필요하지 않다.

별도 백엔드 저장소:

```bash
docker compose up -d
./gradlew bootRun
```

백엔드 기본 주소는 `http://127.0.0.1:8080`, PostgreSQL 호스트 포트는 `5433`,
프런트 기본 주소는 `http://localhost:3000`이다.

## API 계약

- `GET /api/v1/posts`
- `GET /api/v1/posts?cursor={nextCursor}`
- `GET /api/v1/posts/{postId}`
- `GET /actuator/health`

피드 순서, 페이지 크기, cursor 생성은 백엔드 책임이다. 프런트는
`hasNext=false`이면 UI cursor를 `null`로 만들고, `hasNext=true`인데
`nextCursor`가 없으면 잘못된 응답으로 처리한다. cursor를 디코딩, 재생성,
Base64 변환, timestamp/UUID 조립하지 않는다.

게시물 이미지는 백엔드가 반환하는 `/posts/*.jpg` 경로를 그대로 사용하며
`public/posts/`에서 제공한다. 외부 이미지 호스트 설정은 없다.

## 검증

```bash
npm run lint
npm run typecheck
npm test
npm run build
npm run check
```

Vitest는 실제 Spring 서버 없이 `fetch`를 mock해 첫/다음 피드, opaque cursor,
페이지 계약 오류, 400/500, 상세 200/404, 네트워크 오류, 환경변수 누락을
검사한다. 기존 피드 중복 제거, pagination 참고 코드, 댓글 validation,
Supabase migration 보안 계약 테스트도 보존한다.

Spring과 PostgreSQL이 실행 중일 때만 live Playwright를 실행한다.

```bash
E2E_SPRING_READY=1 npm run test:e2e
```

marker가 없으면 백엔드 의존 명세는 사유와 함께 skip된다. skip된 검사는 통과로
간주하지 않는다.

## 배포

Next.js 실행 환경에 서버 전용 `MINIFEED_API_URL`을 설정한다. 배포된 Next.js
서버에서 접근 가능한 Spring API 주소여야 하며 브라우저 공개 변수로 만들지
않는다. 프런트와 백엔드는 계속 별도 저장소와 배포 단위를 유지한다.

## 개발 기록

- 기술 결정과 대안: [`docs/DECISIONS.md`](docs/DECISIONS.md)
- AI 생성 내용의 위험과 실제 검증: [`docs/AI_LOG.md`](docs/AI_LOG.md)
- 단계별 진행: [`docs/PROGRESS.md`](docs/PROGRESS.md)
- 완료 증거: [`DONE.md`](DONE.md)

## 현재 한계

- Spring Security와 인증·세션이 없어 댓글은 조회만 가능하다.
- 댓글 작성·삭제 API와 게시글 작성 API는 구현되거나 추측 호출되지 않는다.
- 실제 게시물 작성, 이미지 업로드, 로그인은 제공하지 않는다.
- `lib/supabase/`, `supabase/`, 기존 댓글 Server Action은 참고용으로 보존되지만
  현재 제품 화면의 실행 경로에는 연결되지 않는다.
