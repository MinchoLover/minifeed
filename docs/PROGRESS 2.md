# MiniFeed 개발 진행 기록

## 2026-07-15 - Preflight 및 범위 확정

- 진행 단계: 저장소 점검과 P0 설계
- 완료한 작업: 기존 Next.js/Supabase 스타터, npm lockfile, Git 상태, `origin`, 환경변수 파일 이름, 설치 도구와 현재 데이터베이스 스키마 상태를 확인했다.
- 발견한 문제: `docs/DECISIONS.md`에 기존 사용자 수정이 있었고, GitHub CLI는 인증되지 않았으며, 라이브 Supabase 프로젝트에는 `posts`와 `comments`가 없다.
- 해결 내용: 기존 문서의 의미를 보존해 결정 기록을 확장하고, 원격 이력을 보호하기 위해 `codex/minifeed-mvp` 브랜치를 만들었다. 데이터베이스는 저장소 migration/seed로 재현하도록 범위를 고정했다.
- 검증: preflight 명령과 Supabase 공개 클라이언트의 테이블 조회를 실행했다. 민감한 환경변수 값은 출력하지 않았다.
- 남은 작업: 데이터/RLS, 피드, 상세와 댓글 쓰기, 테스트, 전체 문서, 품질 게이트, 커밋과 Push.
- 관련 커밋: 첫 문서 커밋 후 갱신 예정
