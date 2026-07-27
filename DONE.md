# MiniFeed definition of done

명령, 파일, Git, runtime 증거만 체크한다. 백엔드 의존 검사는 실제 Spring과
PostgreSQL이 실행된 경우에만 PASS로 표시한다.

## Functional

- [x] PASS: `/`의 첫 읽기는 Server Component에서 Spring
  `GET /api/v1/posts`를 호출한다.
- [x] PASS: 더 보기는 기존 `FeedList -> loadMoreFeed Server Action ->
  getFeedPage` 경계를 유지한다.
- [x] PASS: API `items`를 기존 UI `posts`로 변환하고 `hasNext` 계약을
  검증한다.
- [x] PASS: cursor를 해석·생성하지 않고 `URLSearchParams`로 그대로 전달한다.
- [x] PASS: `mergeFeedPosts`가 페이지 경계 중복 ID를 제거한다.
- [x] PASS: 상세는 Spring `GET /api/v1/posts/{postId}`를 사용하고 로컬 invalid
  UUID와 remote 400/404를 not-found로 처리한다.
- [x] PASS: 피드/상세/댓글 목록, loading, empty, error, not-found, setup 상태를
  유지한다.
- [x] PASS: 댓글 작성 안내가 표시되고 폼과 삭제 버튼은 렌더되지 않는다.
- [ ] NOT IMPLEMENTED: 로그인, 인증, 댓글 작성·삭제는 백엔드 API 미지원 범위다.

## Boundary and security

- [x] PASS: `MINIFEED_API_URL`은 `server-only` 모듈에서만 읽고
  `NEXT_PUBLIC_` 접두어를 사용하지 않는다.
- [x] PASS: fetch는 JSON Accept, no-store, timeout을 사용하고 네트워크와 HTTP
  오류를 구분한다.
- [x] PASS: ProblemDetail `detail`과 전체 오류 본문은 UI나 로그에 노출하지
  않는다.
- [x] PASS: 제품 피드/상세 경로에서는 Supabase Proxy 인증과 Supabase 데이터
  읽기를 실행하지 않는다.
- [x] PASS: Supabase 코드, migration/seed, dependencies, 댓글 Server Action은
  삭제하지 않고 참고용으로 보존했다.

## Tests

- [x] PASS: fetch mock이 첫/다음 피드, `items -> posts`, opaque cursor,
  `hasNext`, 400/500, 상세 200/404/network, invalid UUID, env 누락, trailing
  slash를 검사한다.
- [x] PASS: 기존 피드 dedupe, pagination 참고 코드, 댓글 validation, Supabase
  migration 정적 계약 테스트를 보존했다.
- [x] PASS: 서울 날짜를 server/browser에서 같은 24시간 문자열로 만들어
  hydration mismatch를 방지하는 회귀 테스트를 추가했다.
- [x] PASS: `npm ci`가 lockfile에서 489 packages를 설치했다.
- [x] PASS: `npm run lint`가 오류 없이 완료됐다.
- [x] PASS: `npm run typecheck`가 오류 없이 완료됐다.
- [x] PASS: `npm test`가 7 files, 37 tests를 모두 통과했다.
- [x] PASS: `npm run build`가 Next.js 16 production build를 생성했다.
- [x] PASS: 최종 `npm run check`의 lint, typecheck, 37 unit tests, production
  build가 모두 통과했다.
- [x] PASS: API 설정이 없는 실행에서 invalid UUID 404와 설정 안내 2개가
  통과했다.
- [x] PASS: Spring/PostgreSQL 실행 상태에서 health/hello/feed/detail curl이
  성공했다.
- [x] PASS: live Playwright 5개가 첫 10개, 더 보기 후 12개 unique posts,
  모바일, 상세 댓글, 읽기 전용 UI, 브라우저 직접 Spring 요청 부재를 검증했다.
- [ ] NOT RUN: Spring을 다시 중지해야 하는 실제 API 장애 화면 검사는 실행하지
  않았다.

## Documentation and Git

- [x] PASS: `README.md`, `PROJECT.md`, `docs/DECISIONS.md`,
  `docs/PROGRESS.md`, `docs/AI_LOG.md`가 현재 Spring read-only 범위를 설명한다.
- [x] PASS: 기존 미추적 사용자 문서 4개를 수정하거나 삭제하지 않았다.
- [x] PASS: 기존 브랜치와 이력을 보존하고 reset, rebase, amend, force Push를
  사용하지 않았다.
- [x] PASS: 사용자 지시에 따라 commit과 Push를 실행하지 않았다.
