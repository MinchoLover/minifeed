# MiniFeed

MiniFeed는 SNS 전체를 복제하지 않고 피드 조회에서 본인 댓글 삭제까지 이어지는 한 흐름을 완성한 모바일 우선 MVP다.

`피드 조회 -> 게시물 상세 -> 익명 댓글 작성 -> 새로고침 후 유지 -> 본인 댓글 삭제`

## MVP 범위

- 최신순 게시물과 10개 단위 `(created_at, id)` 복합 커서 더 보기
- 작성자, 로컬 이미지, 설명, 댓글 수, 최근 댓글을 포함한 피드 카드
- 게시물 상세와 전체 댓글 목록
- Supabase Anonymous Sign-Ins 기반 댓글 소유권
- 클라이언트, Server Action, SQL 제약조건의 댓글 1~200자 검증
- 본인 댓글 삭제 UI와 서버 인증 확인, 데이터베이스 RLS
- loading, empty, error, 404 상태와 모바일 반응형 UI
- 재현 가능한 migration, 12개 seed 게시물, 저장소 소유 이미지

좋아요, 팔로우, DM, 스토리, 알림, 검색, 댓글 수정, 게시물 작성, 실제 이미지 업로드는 범위 밖이다. 제품 범위의 유일한 기준은 [`PROJECT.md`](PROJECT.md)다.

## 기술 구성

- Next.js 16 App Router, React 19, TypeScript
- Tailwind CSS와 기존 shadcn/ui 기반 기본 컴포넌트
- Supabase Postgres, Auth, SSR 쿠키 세션, RLS
- Vitest, Playwright, ESLint

초기 조회는 Server Component, 상호작용은 작은 Client Component, 댓글 변경은 Server Action으로 나눴다. 별도 Express 서버 없이 인증 쿠키와 서버 렌더링을 하나의 배포 단위에서 처리한다.

## 화면 경로

| 경로 | 기능 |
| --- | --- |
| `/` | 최신 피드, 최근 댓글, 10개 단위 더 보기 |
| `/posts/[postId]` | 게시물 전체 정보, 댓글 목록, 댓글 작성과 본인 댓글 삭제 |

잘못되었거나 없는 UUID는 route-level 404를 사용한다. 설정 누락과 조회 실패는 서로 다른 안내 상태를 제공한다.

## 데이터와 권한

| 테이블 | 역할 |
| --- | --- |
| `profiles` | 실제 `auth.users`와 1:1인 익명 사용자 표시 정보 |
| `posts` | seed 콘텐츠와 작성자 표시값 스냅샷 |
| `comments` | 게시물, 실제 인증 사용자, 1~200자 본문 |

신규 인증 사용자의 `profiles` 행은 `auth.users` trigger가 생성한다. seed 작성자를 만들기 위해 관리되는 `auth.users`에 가짜 행을 넣지 않고 게시물에 작성자 표시값을 저장한다.

RLS는 다음을 최종 권한 경계로 사용한다.

- `profiles`, `posts`, `comments`: anon/authenticated 읽기 허용
- `comments` insert: authenticated 역할이며 `author_id = auth.uid()`인 행만 허용
- `comments` delete: `author_id = auth.uid()`인 본인 행만 허용
- 게시물 쓰기와 타인 프로필 수정 권한은 부여하지 않음

브라우저가 `author_id`를 보내지 않는다. Server Action이 세션을 확인하고, `comments.author_id` 기본값과 RLS가 `auth.uid()`를 다시 검사한다. service role 키는 앱에 필요하지 않다.

## 로컬 설정

필수 조건은 Node.js 20 이상, npm, Supabase 프로젝트다.

```bash
npm ci
cp .env.example .env.local
```

`.env.local`에 Dashboard의 Project URL과 publishable key를 넣는다.

```dotenv
NEXT_PUBLIC_SUPABASE_URL=your-project-url
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your-publishable-key
```

publishable key 대신 기존 anon key를 같은 변수에 사용할 수 있다. `service_role`, secret key, 데이터베이스 비밀번호는 브라우저 환경변수나 Git에 넣지 않는다.

Supabase Dashboard의 Authentication 설정에서 **Anonymous Sign-Ins**를 활성화한다. 비활성 상태에서도 피드 읽기 오류 UI는 동작하지만 댓글 소유권 흐름은 실행할 수 없다.

SQL Editor 또는 연결된 Supabase CLI에서 다음 순서로 적용한다.

1. `supabase/migrations/20260715180000_create_minifeed.sql`
2. `supabase/seed.sql`

seed는 고정 UUID와 `ON CONFLICT DO NOTHING`을 사용해 다시 적용해도 게시물을 중복 생성하지 않는다. 이미지 네 개는 `public/posts/`에서 제공된다.

```bash
npm run dev
```

기본 주소는 `http://localhost:3000`이다. 환경변수가 없으면 앱은 provider 오류 대신 필요한 변수 이름을 안내한다.

## 검증

```bash
npm run lint
npm run typecheck
npm test
npm run test:e2e
npm run build
```

Unit test는 댓글 검증, 커서, 피드 중복 제거, migration 보안 계약을 provider 없이 검사한다. Playwright는 로컬 Chrome으로 404와 provider 오류 상태를 실행한다.

실제 피드, 댓글 영속성, 본인 삭제, 타인 삭제 거절까지 실행하려면 migration/seed와 Anonymous Sign-Ins를 적용한 뒤 테스트 프로세스에 다음 marker를 추가한다.

```dotenv
E2E_SUPABASE_READY=1
```

marker가 없으면 provider가 필요한 Playwright 명세는 사유와 함께 skip된다. skip된 검사는 통과로 간주하지 않는다.

## 배포

Vercel 프로젝트에 저장소를 연결하고 다음 환경변수를 Preview와 Production에 설정한다.

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`

배포 전에 같은 Supabase 프로젝트에 migration/seed를 적용하고 Anonymous Sign-Ins를 활성화한다. `npm run build`가 Vercel용 production 빌드 기준이다. `E2E_SUPABASE_READY`는 테스트 실행용이며 런타임에 필요하지 않다.

## 개발 기록

- 기술 결정과 대안: [`docs/DECISIONS.md`](docs/DECISIONS.md)
- AI 생성 내용의 위험과 실제 검증: [`docs/AI_LOG.md`](docs/AI_LOG.md)
- 단계별 진행과 커밋: [`docs/PROGRESS.md`](docs/PROGRESS.md)
- 완료 증거: [`DONE.md`](DONE.md)

AI 출력은 그대로 완료로 취급하지 않았다. SQL/RLS 정적 계약, TypeScript, lint, unit test, production build와 실행 가능한 Playwright를 각각 확인하고 발견된 문제를 수정했다.

## 현재 한계

- 댓글 수는 정확성을 위해 조회 시 계산하므로 대규모 데이터에서는 집계 최적화가 필요하다.
- 익명 사용자의 계정 복구, 다른 기기 동기화, 정리 정책은 없다.
- Proxy의 익명 인증은 공개 읽기를 막지 않도록 제한 시간이 있으며, 인증 provider 장애 시 댓글 쓰기에서 다시 명확한 오류를 반환한다.
- 실제 게시물 작성과 이미지 업로드는 구현하지 않았다.

다음 단계는 P0 검증을 모두 통과한 뒤에만 성능 측정에 근거한 집계 최적화나 정식 계정 연결을 검토하는 것이다.
