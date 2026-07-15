# MiniFeed AI 작업 및 검증 기록

## 2026-07-15 - 저장소 점검과 MVP 설계

- 작업 내용: 기존 Next.js/Supabase 상태와 Git 이력, 환경 파일 이름, 설치 버전, 원격 상태를 확인하고 핵심 여정을 고정했다.
- AI가 제안하거나 생성한 내용: 단일 Next.js 구조, 익명 인증, 복합 커서, RLS 중심 권한, seed 작성자 스냅샷 설계를 제안했다.
- 검토한 위험: 기존 사용자 수정 유실, 비밀값 출력, 관리되는 `auth.users` 오염, UI만으로 삭제 권한을 처리하는 문제, `created_at` 동률 페이지 누락을 검토했다.
- 실제로 실행한 검증: `git status --short --branch`, `git log`, `git remote -v`, Node/npm/패키지 버전 확인, 환경변수 이름만 확인, anon 키로 `posts`/`comments` 테이블 존재 여부를 조회했다.
- 수정한 사항: 기존 `docs/DECISIONS.md`의 스타터 선택 근거를 D-002에 보존했다. 초기의 seed 전용 프로필 제안은 실제 사용자 프로필 무결성이 약해져, 게시물 작성자 스냅샷과 `auth.users` FK 프로필을 분리하는 구조로 교정했다.
- 최종 판단: 라이브 Supabase 프로젝트에는 아직 두 테이블이 없으므로 재현 가능한 migration/seed를 먼저 구현하고, 실제 적용 전까지 provider E2E는 별도 상태로 기록해야 한다.
