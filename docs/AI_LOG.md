# MiniFeed AI 작업 및 검증 기록

## 2026-07-15 - 저장소 점검과 MVP 설계

- 작업 내용: 기존 Next.js/Supabase 상태와 Git 이력, 환경 파일 이름, 설치 버전, 원격 상태를 확인하고 핵심 여정을 고정했다.
- AI가 제안하거나 생성한 내용: 단일 Next.js 구조, 익명 인증, 복합 커서, RLS 중심 권한, seed 작성자 스냅샷 설계를 제안했다.
- 검토한 위험: 기존 사용자 수정 유실, 비밀값 출력, 관리되는 `auth.users` 오염, UI만으로 삭제 권한을 처리하는 문제, `created_at` 동률 페이지 누락을 검토했다.
- 실제로 실행한 검증: `git status --short --branch`, `git log`, `git remote -v`, Node/npm/패키지 버전 확인, 환경변수 이름만 확인, anon 키로 `posts`/`comments` 테이블 존재 여부를 조회했다.
- 수정한 사항: 기존 `docs/DECISIONS.md`의 스타터 선택 근거를 D-002에 보존했다. 초기의 seed 전용 프로필 제안은 실제 사용자 프로필 무결성이 약해져, 게시물 작성자 스냅샷과 `auth.users` FK 프로필을 분리하는 구조로 교정했다.
- 최종 판단: 라이브 Supabase 프로젝트에는 아직 두 테이블이 없으므로 재현 가능한 migration/seed를 먼저 구현하고, 실제 적용 전까지 provider E2E는 별도 상태로 기록해야 한다.

## 2026-07-15 - 데이터 모델과 RLS 검토

- 작업 내용: profiles/posts/comments 구조, seed 작성자, feed RPC, 권한 정책을 작성했다.
- AI가 제안하거나 생성한 내용: 실제 auth profile과 seed 게시물 작성자 스냅샷 분리, `(created_at, id)` cursor, 실시간 댓글 수 집계, owner-only insert/delete 정책을 생성했다.
- 검토한 위험: 가짜 `auth.users`, security definer 우회, 함수가 RLS를 우회하는 문제, 클라이언트 `author_id` 신뢰, 동률 timestamp 누락을 검토했다.
- 실제로 실행한 검증: migration/seed 정적 점검, seed UUID/이미지 경로 검사, 독립적인 SQL/RLS 검토, Vitest database contract 4개를 실행했다.
- 수정한 사항: feed 함수는 `security invoker`와 제한된 execute grant를 사용하고, comments는 `auth.uid()` 기본값과 insert/delete RLS를 모두 적용했다.
- 최종 판단: 정적 구조와 계약 테스트는 통과했다. 실제 타인 삭제 거절은 remote schema 적용 전이라 live 검증하지 못했다.

## 2026-07-15 - 피드, 인증, 댓글 구현 검토

- 작업 내용: 피드/상세 UI, 익명 세션, Server Action 댓글 작성과 삭제를 구현했다.
- AI가 제안하거나 생성한 내용: 10+1 cursor 조회, client merge dedupe, 공유 댓글 validation, 서버 revalidation, owner 조건부 삭제 UI를 생성했다.
- 검토한 위험: 변조 cursor, 중복 제출, 실패 시 본문 손실, 사용자 전달 owner ID, claims 확인 오류에서 새 identity 생성, UI만으로 권한 처리하는 문제를 검토했다.
- 실제로 실행한 검증: lint/typecheck/build, cursor 직접 probe, 댓글 1/200/201자 probe, unit 21개, staged diff와 secret scan을 실행했다.
- 수정한 사항: cursor runtime 검증, Load more transport catch, pending lock, 실패 본문 보존, Server Action user 확인과 owner filter를 추가했다. 삭제 최종 권한은 RLS에 남겼다.
- 최종 판단: 로컬 코드 경계는 요구사항과 일치한다. 새로고침 영속성과 실제 삭제는 provider 설정 후 Playwright로 확인해야 한다.

## 2026-07-15 - Playwright와 AI 생성 코드 교정

- 작업 내용: 실행 가능한 route/error 테스트와 live feed/comment/RLS 명세를 작성했다.
- AI가 제안하거나 생성한 내용: 설치된 Chrome, Next dev webServer, provider marker 기반 skip, 두 익명 Supabase client를 이용한 직접 RLS 음성 테스트를 구성했다.
- 검토한 위험: skip을 통과로 오인하는 문제, provider 장애가 공개 페이지를 막는 문제, 병렬 dev 프로세스의 캐시 충돌, App Router streamed not-found 상태 코드를 검토했다.
- 실제로 실행한 검증: Playwright를 반복 실행했다. 첫 실행은 navigation timeout, 두 번째는 dev 캐시 충돌, 최종 실행은 2 PASS/4 SKIPPED로 종료했다. 독립 `curl`로 not-found UI 내용도 확인했다.
- 수정한 사항: Proxy/provider fetch timeout과 유효 경로 조건을 추가하고 헤더 원격 claims 조회를 제거했다. Playwright worker를 1로 고정하고 HTTP status 대신 route-level not-found UI를 검사했다.
- 최종 판단: provider 없이 실행 가능한 브라우저 상태는 통과했다. live 네 개는 명세만 존재하며 migration/Anonymous Sign-Ins 적용 전에는 통과로 보고하지 않는다.
