# PROJECT - MiniFeed

## Snapshot

- Status: Spring API read integration
- Frontend repository: `MinchoLover/minifeed`
- Backend repository: `MinchoLover/minifeedBE`
- Target branch: `codex/minifeed-mvp`
- Current delivery: local changes only; commit and Push are not authorized

## Problem and target user

MiniFeed는 별도 Spring Boot/PostgreSQL 백엔드가 제공하는 게시물 데이터를 기존
Next.js 피드 디자인으로 안전하게 표시한다. 대상 사용자는 최신 게시물과 댓글을
읽고 상세로 이동하려는 게스트다.

## Primary journey

1. `/`에서 Spring API가 제공한 첫 피드 페이지를 본다.
2. 더 보기를 눌러 기존 Server Action 경계를 통해 다음 cursor 페이지를 받는다.
3. 게시물을 선택해 `/posts/[postId]` 상세로 이동한다.
4. 전체 댓글을 읽고, 쓰기 기능이 아직 제공되지 않는다는 안내를 확인한다.

## P0 scope

- Server Component 기반 첫 피드 조회와 기존 Server Action 기반 더 보기
- API `items`에서 UI `posts`로의 typed boundary 변환과 최소 runtime 검증
- 상세와 댓글 목록 읽기, loading/empty/error/not-found/setup 상태
- 서버 전용 `MINIFEED_API_URL`, 안전한 오류 처리, 로컬 이미지 유지

## Non-goals

- 로그인, 인증, Spring Security, Spring Session
- 게시글 작성, 댓글 작성·삭제, 댓글 수정
- 이미지 업로드, 외부 이미지 host, Supabase Storage
- 브라우저에서 Spring API 직접 fetch, 새 Route Handler, CORS 우회
- cursor 해석·생성·변환

## Architecture and constraints

```text
Browser -> Next.js server boundary -> Spring Boot REST API -> PostgreSQL
```

- 프런트와 백엔드는 별도 Git 저장소이며 HTTP API로만 연결한다.
- 브라우저는 Spring API를 직접 호출하지 않는다.
- `MINIFEED_API_URL`은 `NEXT_PUBLIC_` 접두어가 없는 서버 전용 변수다.
- Spring API base URL은 마지막 slash 유무와 무관하게 처리한다.
- fetch는 `Accept: application/json`, `cache: "no-store"`, 제한 시간을 사용한다.
- API의 ProblemDetail `detail`, 전체 응답 본문, 내부 예외는 사용자나 브라우저
  로그로 전달하지 않는다.
- 서버 로그에는 HTTP status, path endpoint, 안전한 title만 기록한다.

## Data contracts

- 백엔드 피드의 `items`는 프런트 UI의 `posts`로 변환한다.
- `hasNext=false`이면 UI `nextCursor`는 항상 `null`이다.
- `hasNext=true`인데 `nextCursor`가 없으면 query failure로 처리한다.
- cursor는 백엔드 소유의 opaque token이며 `URLSearchParams`로 그대로 전달한다.
- 상세 UUID는 로컬 형식 검증 후 path segment로 안전하게 인코딩한다.
- 상세 400/404는 not-found, 500/네트워크/invalid JSON·shape는 route error다.
- 피드 정렬과 최대 10개 페이지 크기는 백엔드 책임이며 프런트에서 재정렬하지
  않는다.

## Read-only comments

백엔드 인증과 쓰기 API가 없으므로 댓글 폼과 삭제 버튼을 현재 렌더 트리에서
제거한다. `PostComment.isOwner`가 `true`여도 삭제 UI가 나타나지 않는다. 기존
Supabase 댓글 Server Action과 컴포넌트 파일은 참고용으로 보존하지만 제품
화면에서 import하지 않는다.

## Preserved Supabase reference

`lib/supabase/`, `supabase/`, Proxy starter 인증 경로, migration/seed,
dependencies, 댓글 Server Action은 삭제하지 않는다. MiniFeed `/`와
`/posts/[postId]` 요청은 Supabase 세션 확인이나 데이터 읽기를 실행하지 않는다.
Supabase Proxy는 기존 starter `/auth`와 `/protected` 경로에서만
`hasSupabaseEnvVars`를 사용한다.

## Acceptance checks

| Area | Evidence |
| --- | --- |
| Feed | `/api/v1/posts` 호출, `items -> posts`, 첫 페이지와 더 보기 |
| Cursor | 수정·해석 없이 `URLSearchParams`로 전달, 중복 ID merge 방지 |
| Detail | valid detail, local invalid UUID/remote 404 not-found |
| Comments | 목록 표시, 작성 안내, 폼·삭제 버튼·쓰기 API 호출 없음 |
| Failure | missing config, empty, loading, network/500, malformed response |
| Security | server-only base URL, no browser Spring/Supabase product request |
| Quality | npm ci, lint, typecheck, unit, build, check의 실제 결과 기록 |

## Demo path

1. 별도 백엔드에서 PostgreSQL과 Spring Boot를 실행한다.
2. 프런트 `.env.local`에 `MINIFEED_API_URL=http://127.0.0.1:8080`을 설정한다.
3. `npm run dev` 후 `/`에서 피드와 더 보기를 확인한다.
4. `/posts/10000000-0000-4000-8000-000000000001`에서 상세와 읽기 전용 댓글을
   확인한다.

## Completion policy

실행한 검사만 PASS로 기록한다. 백엔드가 꺼져 있으면 live 연동 실패를 코드
실패로 기록하지 않고, mock 단위 테스트와 정적 품질 게이트 결과 및 미검증 항목을
분리한다. 댓글 작성·삭제와 인증은 백엔드 지원 전까지 완료로 표시하지 않는다.
