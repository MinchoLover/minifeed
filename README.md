# MiniFeed

MiniFeed는 사진 중심의 모바일 우선 피드입니다. 피드와 게시글·댓글을 읽고,
브라우저별 게스트 식별자로 익명 댓글을 작성하거나 본인이 작성한 댓글을 삭제할
수 있습니다.

프런트엔드와 백엔드는 서로 다른 Git 저장소로 운영하며, 이 저장소는 Next.js
프런트엔드(`MinchoLover/minifeed`)입니다.

## 현재 아키텍처

```text
브라우저
  ↓
Next.js 서버
  ↓ HTTP REST API
Spring Boot REST API
  ↓
PostgreSQL
```

- **Next.js**는 화면을 렌더링하고, 게스트 쿠키를 관리하며, 서버에서만 Spring
  Boot API를 호출합니다.
- **Spring Boot**는 피드, 게시글 상세, 익명 댓글 작성·삭제 REST API를 제공합니다.
- **PostgreSQL**은 사용자, 프로필, 게시글, 댓글을 저장하는 백엔드 데이터베이스입니다.
- 두 프로젝트는 HTTP REST API로만 통신합니다. 브라우저가 Spring Boot에 직접
  요청하지 않으므로 백엔드에 전체 허용 CORS를 설정할 필요가 없습니다.

피드와 상세의 최초 읽기는 Next.js Server Component에서, 다음 페이지·댓글
작성·삭제는 Next.js Server Action에서 Spring API로 전달됩니다. API 주소와
게스트 UUID는 브라우저 JavaScript에 전달하지 않습니다.

## 기술 스택

- Next.js 16 App Router, React 19, TypeScript
- Tailwind CSS, Radix UI, Lucide 아이콘
- 별도 Spring Boot REST API와 PostgreSQL

## 주요 기능

- 최신 피드의 첫 페이지 조회
- 백엔드가 발급한 opaque cursor를 그대로 사용하는 다음 페이지 조회
- 게시글과 전체 댓글 상세 조회
- 브라우저별 익명 댓글 작성
- `isOwner`가 `true`인 본인 댓글 표시 및 삭제
- 로딩, 빈 화면, API 연결 오류, 게시글 not-found 상태

## 로컬 실행

프런트를 실행하기 전에 **별도의 MiniFeed Spring Boot 백엔드와 PostgreSQL이
실행 중이어야 합니다.** 이 저장소에는 백엔드 실행 스크립트가 포함되어 있지
않습니다.

```bash
npm install
cp .env.example .env.local
npm run dev
```

현재 `package.json`에서 제공하는 명령은 다음과 같습니다.

| 명령 | 용도 |
| --- | --- |
| `npm run dev` | Next.js 개발 서버 실행 |
| `npm run build` | production build 생성 |
| `npm run start` | production 서버 실행 |
| `npm run lint` | ESLint 검사 |
| `npm run typecheck` | TypeScript 타입 검사 |
| `npm run check` | lint, typecheck, build 순차 실행 |

현재 `package.json`에는 별도의 `test` 또는 E2E 스크립트가 없습니다.

## 환경변수

`.env.local`에 Next.js 서버 전용 API 주소를 설정합니다.

```env
MINIFEED_API_URL=http://127.0.0.1:8080
```

`NEXT_PUBLIC_` 접두어를 붙이지 마세요. `MINIFEED_API_URL`은
`server-only` 데이터 접근 모듈에서만 읽고, 브라우저 번들에 포함되면 안 됩니다.
배포 환경에서는 브라우저가 아니라 **Next.js 서버에서 접근 가능한** Spring API
주소를 사용해야 합니다.

## 백엔드 연결 방식

`lib/minifeed/data.ts`가 API URL 결합, JSON 파싱, 응답 형태 확인, network/HTTP
오류 처리를 중앙에서 수행합니다. 이 파일은 server-only 모듈이므로 Client
Component가 Spring API를 직접 호출하지 않습니다.

피드 cursor는 백엔드가 소유한 opaque 문자열입니다. 프런트는 cursor를 해석하거나
재생성하지 않고 다음 요청의 query parameter로 그대로 전달합니다.

## API 및 Swagger 확인

로컬 백엔드가 실행 중일 때 다음 주소를 확인할 수 있습니다.

```text
Backend API: http://127.0.0.1:8080
Swagger UI: http://127.0.0.1:8080/swagger-ui.html
OpenAPI JSON: http://127.0.0.1:8080/v3/api-docs
Health Check: http://127.0.0.1:8080/actuator/health
```

| Method | Path | 용도 |
| --- | --- | --- |
| GET | `/api/v1/posts` | 피드 조회 |
| GET | `/api/v1/posts?cursor={nextCursor}` | 피드 다음 페이지 |
| GET | `/api/v1/posts/{postId}` | 게시글 및 댓글 상세 |
| POST | `/api/v1/posts/{postId}/comments` | 익명 댓글 작성 |
| DELETE | `/api/v1/posts/{postId}/comments/{commentId}` | 본인 댓글 삭제 |

## 익명 댓글 동작

1. Next.js Proxy는 첫 방문에서 브라우저별 UUID를 생성해
   `minifeed_guest_id` httpOnly 쿠키에 저장합니다.
2. Next.js 서버는 게시글 상세 조회와 댓글 작성·삭제 요청에 이 UUID를
   `X-Guest-Id` 헤더로 Spring Boot에 전달합니다.
3. 같은 UUID로 요청해야 백엔드 응답의 `isOwner`가 `true`가 되고 삭제 버튼이
   표시됩니다.
4. 댓글 사용자 이름은 별도의 httpOnly 쿠키에 보관해 다음 작성 폼의 기본값으로
   사용할 수 있습니다.

`X-Guest-Id`는 로그인 전 MVP 데모용 식별자이며 실제 인증 수단이 아닙니다.
쿠키를 지우거나 복제하면 소유권을 잃거나 공유할 수 있습니다. 운영 서비스에서는
로그인 세션이나 검증된 토큰 기반의 인증·인가로 교체해야 합니다.

프런트는 현재 다음 입력을 검증합니다.

- 사용자 이름: `^[a-z0-9][a-z0-9_-]{2,39}$` — 영문 소문자, 숫자, `_`, `-`로
  구성된 3~40자
- 댓글 본문: 공백을 제거한 뒤 1~200자

이 문서 작성 시 로컬 Spring 서버가 실행 중이지 않아 OpenAPI에서 백엔드의 동일한
validation 제약을 재확인하지 못했습니다. 백엔드 배포 전 Swagger/OpenAPI 계약과
위 제한이 같은지 확인해야 합니다.

## 이미지 처리

Spring Boot 응답은 `/posts/*.jpg` 형태의 이미지 경로를 반환합니다. 실제 이미지
파일은 이 Next.js 프로젝트의 `public/posts`에 있습니다. 이미지가 보이지 않으면
먼저 백엔드 DB가 아니라 `public/posts`의 해당 파일과 응답 경로를 확인하세요.

## 현재 지원·미지원 범위

### 지원

- 피드 첫 페이지 조회
- cursor 기반 다음 페이지 조회
- 게시글과 댓글 상세 조회
- 브라우저별 익명 댓글 작성
- 본인 댓글 표시 및 삭제

### 미지원

- 로그인 및 실제 인증
- 게시글 작성
- 이미지 업로드

## 자주 발생하는 문제

| 증상 | 확인 방법 |
| --- | --- |
| 피드 대신 연결 안내가 보임 | `.env.local`의 `MINIFEED_API_URL`을 설정한 뒤 Next.js 개발 서버를 다시 시작합니다. |
| 피드 또는 댓글을 읽지 못함 | Spring Boot와 PostgreSQL이 실행 중인지, Health Check가 응답하는지 확인합니다. |
| 이미지가 보이지 않음 | Spring 응답의 `/posts/*.jpg` 경로와 `public/posts`의 파일 이름을 비교합니다. |
| 삭제 버튼이 보이지 않음 | 댓글 작성 때와 같은 브라우저·같은 `minifeed_guest_id` 쿠키인지 확인합니다. |
| 댓글이 삭제되지 않음 | Spring API가 `X-Guest-Id`로 소유권을 검사하므로, 다른 UUID의 댓글은 삭제할 수 없습니다. |

## 아키텍처 변경 이력

현재 제품 런타임은 Spring Boot를 유일한 데이터 소스로 사용합니다. 이 저장소의
실제 소스와 `package.json`, `.env.example`에서 Supabase package, 환경변수,
client import, Proxy 세션 갱신 코드는 확인되지 않았습니다. 따라서 Supabase
Anonymous Sign-In이나 RLS를 현재 댓글 권한 구조로 설명하지 않습니다.

이 저장소의 Git remote는 프런트엔드 저장소만 가리킵니다. 백엔드 저장소 URL은
이 checkout의 README, remote, 프로젝트 문서에서 확인되지 않았으므로 임의의 URL을
기록하지 않았습니다.
