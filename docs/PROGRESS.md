# MiniFeed 개발 진행 기록

## 2026-07-15 - Preflight와 범위 확정

- 진행 단계: 저장소, 브랜치, working tree, 이력, origin, package/lockfile, 환경변수 이름, 기존 구현을 점검했다.
- 완료한 작업: `PROJECT.md`를 유일한 범위 기준으로 고정하고 기존 `docs/DECISIONS.md` 수정의 의미를 보존했다.
- 발견한 문제: GitHub CLI는 인증되지 않았고 라이브 Supabase에는 MiniFeed 테이블과 feed RPC가 없으며 Anonymous Sign-Ins도 비활성 상태다.
- 해결 내용: 기존 HEAD에서 `codex/minifeed-mvp`를 만들고 provider 작업과 로컬 작업을 분리했다.
- 관련 커밋: `677886e docs: define MiniFeed MVP scope and delivery plan`

## 2026-07-15 - 데이터와 권한

- 진행 단계: 재현 가능한 Supabase 기반을 구현했다.
- 완료한 작업: 세 테이블, 제약조건, compound indexes, 신규 인증 사용자 profile trigger, grants/RLS, security-invoker feed RPC, 12개 seed와 네 개 로컬 이미지를 추가했다.
- 발견한 문제: seed 작성자를 위해 `auth.users`를 조작하면 관리되는 인증 데이터 무결성이 깨진다.
- 해결 내용: 실제 인증 profile과 게시물 작성자 표시 스냅샷을 분리하고 댓글만 실제 `auth.uid()`에 연결했다.
- 관련 커밋: `9e7eacb feat: add Supabase schema seed data and RLS`

## 2026-07-15 - 피드와 댓글 수직 흐름

- 진행 단계: 읽기와 쓰기 UI를 연결했다.
- 완료한 작업: 10+1 복합 커서 피드, 중복 제거 Load more, 상세/전체 댓글, loading/empty/error/not-found, 익명 세션 시도, 댓글 작성과 본인 삭제를 구현했다.
- 발견한 문제: 손상된 커서, transport 예외, claims 확인 실패가 각각 페이지 오류, 접근성 알림 누락, 기존 신원 덮어쓰기 위험을 만들 수 있었다.
- 해결 내용: cursor 형태/길이/UUID를 검증하고 Load more 예외 경로와 전용 live region을 추가했으며 claims 검증 실패에서는 새 신원을 만들지 않게 했다.
- 관련 커밋: `0bc16a6 feat: implement responsive paginated post feed`, `08d404b feat: add post detail and comment workflow`

## 2026-07-15 - 테스트와 품질 복구

- 진행 단계: provider 없는 검사와 live 명세를 분리했다.
- 완료한 작업: Vitest 21개, Playwright 6개 명세, package scripts, 예시 환경변수, Next 16 ESLint flat config를 추가했다.
- 발견한 문제: Next/ESLint 버전 불일치, React effect lint 위반, provider 장애 시 Proxy와 헤더 claims 조회 지연, 병렬 dev 캐시 충돌, streamed not-found의 HTTP 200 특성이 드러났다.
- 해결 내용: 호환 버전을 고정하고 `useSyncExternalStore`로 hydration을 표현했다. Supabase fetch 제한 시간, 유효 경로 조건, 네트워크 없는 헤더, 단일 Playwright worker를 적용하고 404는 route UI로 검증했다.
- 검증: `npm ci` PASS; lint PASS; typecheck PASS; unit 21 PASS; build PASS; Playwright 2 PASS, provider-dependent 4 SKIPPED; secret scan PASS.
- 관련 커밋: `7e67978 test: cover feed and comment flows`

## 2026-07-15 - GitHub 전달

- 진행 단계: 원격 이력 보호와 normal Push를 완료했다.
- 완료한 작업: `git fetch --prune origin` 후 `origin/main...HEAD`가 0 behind/6 ahead임을 확인하고 `git push -u origin codex/minifeed-mvp`를 실행했다.
- Push 결과: 기존 `origin`에 새 브랜치가 생성되고 upstream tracking이 설정됐다.
- 관련 커밋: `96042e3 docs: complete setup and development records`

## 2026-07-15 당시 남은 provider 작업 (역사적 참고)

- Supabase에서 migration/seed 적용과 Anonymous Sign-Ins 활성화
- `E2E_SUPABASE_READY=1`로 네 개 live Playwright 명세 실행

## 2026-07-27 - Spring API 읽기 경로 전환

- 진행 단계: 기존 Supabase 제품 읽기를 별도 Spring Boot REST API로
  전환했다.
- 완료한 작업: `MINIFEED_API_URL` 서버 전용 설정, `apiFetch`, runtime DTO
  검증, `items -> posts` 변환, opaque cursor 전달, 상세 400/404 처리,
  network/500 오류 처리를 구현했다. 더 보기는 기존 Server Action을 유지했다.
- 환경 분리: `hasSupabaseEnvVars`와 `hasMiniFeedApiUrl`을 분리하고 Supabase
  Proxy가 `/`와 `/posts/[postId]`에서 네트워크 인증을 실행하지 않게 했다.
- 댓글 경계: 목록 읽기는 유지하고 작성 안내로 교체했다. 댓글 폼과 삭제 버튼은
  import graph에서 제거해 `isOwner=true`여도 mutation UI가 노출되지 않는다.
- 보존: Supabase client, migration/seed, dependencies, 기존 댓글 Server
  Action과 컴포넌트 파일은 삭제하지 않았다.
- 테스트: Spring fetch mock과 읽기 전용 owner 댓글 단위 테스트를 추가했다.
  `npm ci` PASS, lint PASS, typecheck PASS, 전체 unit 7 files/37 tests PASS,
  production build와 최종 `npm run check` PASS를 확인했다.
- 발견한 문제: 최초 typecheck에서 `.next/types`의 오래된 `* 2.ts` 생성
  산출물이 중복 선언을 만들었다. production build가 `.next`를 정상
  재생성한 뒤 같은 typecheck가 PASS했다.
- Git: 기존 미추적 사용자 문서 4개를 보존했으며 사용자 지시에 따라 commit과
  Push를 실행하지 않았다.
- 실제 연동 상태: Docker Desktop과 PostgreSQL/Spring 기동 후 health `UP`,
  hello, 첫 10개 feed와 opaque next cursor, 테스트 상세와 댓글 3개 응답을
  확인했다. live Playwright는 5 PASS/2 조건부 SKIPPED였다. 첫 피드, 더 보기
  후 12개 unique IDs, 모바일, 상세 댓글, 쓰기 UI 미노출, 브라우저의 8080 직접
  요청 부재가 통과했다.
- live 교정: 서버는 `오전`, Chrome은 `AM`으로 날짜를 렌더링해 hydration이
  깨지고 더 보기가 멈췄다. 서울 시간을 locale day-period 없는 24시간 문자열로
  조립하고 회귀 테스트를 추가했다. API URL이 있는 build가 `/`를 prerender하며
  Spring에 연결하려던 문제는 피드 루트를 동적 렌더링해 제거했다.
- 샌드박스 기록: 첫 `npm run check` build와 첫 Playwright는 로컬 포트
  바인딩 `EPERM`으로 실패했다. 같은 명령을 허용된 환경에서 재실행해 check
  PASS와 E2E 2 PASS/5 SKIPPED를 확인했다.
