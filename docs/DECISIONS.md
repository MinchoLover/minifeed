# MiniFeed 개발 의사결정 기록

## D-001: 전체 SNS가 아닌 피드와 댓글 핵심 흐름을 구현한다

- 날짜: 2026-07-15
- 상황: 기능 수보다 브라우저부터 데이터베이스까지 이어지는 한 흐름과 그 검증 과정이 평가 대상이다.
- 검토한 선택지: 인스타그램 기능을 폭넓게 복제하거나, 피드와 댓글 소유권 흐름만 완결한다.
- 최종 결정: 피드 조회, 상세 조회, 댓글 작성과 새로고침 유지, 본인 댓글 삭제를 P0로 고정한다.
- 선택한 이유: 작은 범위에서 지속성, 인증, 권한, 실패 상태를 실제로 연결하고 검증할 수 있다.
- 단점 또는 대가: 좋아요, 팔로우, DM, 스토리 같은 익숙한 SNS 기능은 제공하지 않는다.
- 향후 변경 조건: `DONE.md`의 P0 항목과 품질 게이트가 모두 증명된 뒤에만 P1을 검토한다.
- 영향 파일: `PROJECT.md`, `DONE.md`, `app/`, `components/minifeed/`

## D-002: Next.js 단일 프로젝트와 Supabase 공식 SSR 구조를 사용한다

- 날짜: 2026-07-15
- 상황: 피드와 댓글 기능을 프론트엔드, 서버, 데이터베이스까지 짧은 주기로 구현해야 한다. 저장소에는 이미 `with-supabase` 기반 Next.js 스타터와 브라우저/서버 클라이언트, Proxy가 있다.
- 검토한 선택지: React와 Express를 분리하거나, Next.js에 Supabase SSR을 처음부터 설정하거나, 기존 공식 예제 구조를 이어서 사용한다.
- 최종 결정: App Router Server Component와 Server Action을 사용하는 Next.js 단일 프로젝트를 유지하고 기존 Supabase SSR 쿠키 구성을 확장한다.
- 선택한 이유: 인증 기반 서버 렌더링과 배포 단위를 하나로 유지하면서 도메인 기능에 집중할 수 있다.
- 단점 또는 대가: 스타터의 튜토리얼 화면과 불필요한 코드를 분석하고 제품 화면으로 교체해야 하며, 브라우저/서버 클라이언트와 Proxy의 역할을 명확히 구분해야 한다
- 향후 변경 조건: 독립 배포나 별도 API 소비자가 실제 요구사항이 될 때 백엔드 분리를 검토한다.
- 영향 파일: `app/`, `lib/supabase/`, `proxy.ts`

## D-003: 로그인 화면 대신 Supabase 익명 인증으로 소유권을 만든다

- 날짜: 2026-07-15
- 상황: 댓글 작성자와 삭제 권한에는 실제 사용자 ID가 필요하지만 로그인 UI는 제품 목표가 아니다.
- 검토한 선택지: 가짜 로컬 사용자, 이메일 로그인 강제, Supabase 익명 로그인.
- 최종 결정: 세션이 없으면 Proxy에서 익명 로그인을 시도하고, 쓰기 Server Action에서도 세션을 다시 확인한다. 신규 `auth.users` 행의 프로필은 데이터베이스 트리거가 생성한다.
- 선택한 이유: 별도 로그인 흐름 없이 실제 `auth.uid()`와 RLS로 댓글 소유권을 검증할 수 있다.
- 단점 또는 대가: Supabase Dashboard에서 Anonymous Sign-Ins를 수동으로 활성화해야 한다. 첫 제품 접근에서 인증을 시도하므로 봇도 익명 사용자를 만들 수 있고, 익명 사용자 정리와 rate limit 정책은 MVP 밖이다.
- 향후 변경 조건: 계정 복구, 여러 기기 동기화, 영구 닉네임이 필요해지면 정식 계정 연결을 도입한다.
- 영향 파일: `lib/supabase/proxy.ts`, `app/actions/comments.ts`, `supabase/migrations/`

## D-004: 무한 스크롤 대신 복합 커서 기반 더 보기를 구현한다

- 날짜: 2026-07-15
- 상황: 최초 10개와 중복 없는 다음 페이지가 필요하고, 탐색 중 새 게시물이 추가되어도 순서가 안정적이어야 한다.
- 검토한 선택지: 무한 스크롤, offset 페이지네이션, `(created_at, id)` 복합 커서 더 보기.
- 최종 결정: RLS를 유지하는 `security invoker` SQL 함수에서 `created_at DESC, id DESC` 순서와 같은 두 값을 담은 검증된 불투명 커서를 사용해 11개를 조회하고 10개만 반환한다.
- 선택한 이유: offset보다 삽입에 안정적이고 버튼 기반이라 동작과 접근성을 검증하기 쉽다.
- 단점 또는 대가: SQL 함수의 실행 권한, RLS 적용 여부, 커서 검증을 함께 유지해야 한다.
- 향후 변경 조건: 실행 계획이 악화되면 함수의 반환 구조나 집계 전략을 측정 결과에 맞게 바꾼다.
- 영향 파일: `lib/minifeed/pagination.ts`, `lib/minifeed/data.ts`, `components/minifeed/feed-list.tsx`

## D-005: 실제 업로드 대신 저장소의 seed 이미지를 사용한다

- 날짜: 2026-07-15
- 상황: 게시물의 시각적 확인은 필요하지만 파일 업로드, Storage 정책, 변환 파이프라인은 범위 밖이다.
- 검토한 선택지: 외부 이미지 URL, Supabase Storage 업로드, 저장소가 소유하는 로컬 이미지.
- 최종 결정: `public/posts/`의 정적 이미지 경로를 seed 게시물에서 재사용한다.
- 선택한 이유: 외부 가용성이나 자격증명 없이 레이아웃과 이미지 비율을 재현할 수 있다.
- 단점 또는 대가: 실제 작성/업로드 경험과 미디어 최적화 정책은 검증하지 않는다.
- 향후 변경 조건: 게시물 작성이 P0가 되면 Storage RLS와 업로드 검증을 설계한다.
- 영향 파일: `public/posts/`, `supabase/seed.sql`, `next.config.ts`

## D-006: `comment_count`를 저장하지 않고 조회 시 계산한다

- 날짜: 2026-07-15
- 상황: 피드 카드에 댓글 수와 최근 댓글이 필요하지만 쓰기마다 카운터를 동기화하면 추가 트리거와 복구 경로가 생긴다.
- 검토한 선택지: `posts.comment_count` 비정규화, 별도 집계 테이블, 관계 조회 결과의 댓글 수 계산.
- 최종 결정: MVP에서는 `security invoker` 피드 함수가 댓글 수를 실시간 집계하고 최근 일부를 JSON으로 반환한다.
- 선택한 이유: seed 규모와 데모 트래픽에서는 일관성을 우선하며 카운터 드리프트 가능성을 제거한다.
- 단점 또는 대가: 댓글이 많은 게시물은 매 피드 조회의 집계 비용이 커질 수 있다.
- 향후 변경 조건: 실제 데이터에서 지연이 기준을 넘으면 트리거 기반 카운터나 별도 집계 테이블을 도입하고 드리프트 복구 절차를 함께 만든다.
- 영향 파일: `lib/minifeed/data.ts`, `components/minifeed/post-card.tsx`

## D-007: seed 게시물에는 작성자 스냅샷을 저장한다

- 날짜: 2026-07-15
- 상황: 최소 12개 seed 게시물에는 작성자가 필요하지만 관리되는 `auth.users`에 가짜 사용자를 직접 삽입하면 안 된다.
- 검토한 선택지: 가짜 `auth.users` 삽입, seed 전용 프로필 행, 게시물에 작성자 표시값 스냅샷 저장.
- 최종 결정: `profiles.id`는 실제 `auth.users`만 FK로 참조하고 댓글 작성자에 사용한다. seed 게시물은 `author_name`, `author_handle`, 선택적 avatar URL을 자체 보관한다.
- 선택한 이유: 관리되는 인증 스키마와 실제 사용자 프로필의 무결성을 지키면서 seed 콘텐츠를 재현할 수 있다. 댓글 RLS는 계속 `auth.uid() = author_id`로 검사한다.
- 단점 또는 대가: 게시물 작성자의 이름이 바뀌어도 과거 게시물 스냅샷은 자동 갱신되지 않고, 게시물/댓글 작성자 표현의 쿼리 형태가 다르다.
- 향후 변경 조건: 실제 사용자의 게시물 작성이 도입되면 `posts.author_id`와 표시 스냅샷을 함께 두거나 별도 콘텐츠 작성자 모델을 설계한다.
- 영향 파일: `supabase/migrations/`, `supabase/seed.sql`, `lib/minifeed/types.ts`

## D-008: 인증 provider 실패가 공개 읽기와 404를 막지 않게 한다

- 날짜: 2026-07-15
- 상황: Playwright에서 Anonymous Sign-Ins가 비활성화되거나 원격 연결이 불안정할 때 표시용 claims 조회와 익명 로그인 시도가 공개 피드 및 잘못된 게시물 응답을 오래 지연시키는 문제가 드러났다.
- 검토한 선택지: 모든 페이지가 인증을 끝까지 기다리기, 인증을 제거하고 가짜 로컬 ID 사용하기, 제품 경로에서만 제한 시간 안에 인증을 시도하고 쓰기 시점에 다시 확인하기.
- 최종 결정: 유효한 제품 경로에서만 Proxy가 익명 인증을 시도하고 짧은 요청 제한 시간을 둔다. 헤더의 표시용 원격 claims 조회는 제거하며, 댓글 Server Action은 실제 세션을 다시 확인한다.
- 선택한 이유: 공개 읽기와 404는 provider 장애와 독립적으로 응답하면서도 댓글 소유권은 실제 Supabase 사용자와 RLS로 유지된다.
- 단점 또는 대가: 느린 네트워크에서는 첫 Proxy 인증이 중단된 뒤 댓글 제출 시 다시 인증을 시도할 수 있으며 헤더에는 구체적인 guest suffix가 표시되지 않는다.
- 향후 변경 조건: provider 가용성 지표와 로그인 실패율이 수집되면 제한 시간을 조정하거나 읽기 이후 비동기 세션 준비 방식을 검토한다.
- 영향 파일: `lib/supabase/fetch.ts`, `lib/supabase/proxy.ts`, `components/minifeed/app-header.tsx`, `app/actions/comments.ts`

## D-009: 현재 읽기 경로를 별도 Spring API로 전환한다

- 날짜: 2026-07-27
- 상황: 게시물 읽기의 소유권이 별도 `minifeedBE` Spring Boot 저장소로
  이동했으며 Spring에는 CORS 설정과 인증·댓글 쓰기 API가 아직 없다. D-002,
  D-003, D-004, D-006, D-008의 Supabase 제품 경로 결정은 역사적 구현 기록으로
  보존하되 현재 읽기 경로에는 적용하지 않아야 한다.
- 검토한 선택지: 두 저장소 합치기, 브라우저가 Spring을 직접 호출하도록 CORS
  추가, Next.js Route Handler 프록시 추가, 기존 Server Component/Server
  Action 경계에서 HTTP API 호출.
- 최종 결정: 프런트와 백엔드를 별도 저장소로 유지하고 HTTP API로만 연결한다.
  첫 피드와 상세는 Server Component가 읽고, 더 보기는 기존 `loadMoreFeed`
  Server Action을 유지한다. 브라우저는 Spring을 직접 호출하지 않으며 새 Route
  Handler를 만들지 않는다.
- 환경과 데이터 결정: `MINIFEED_API_URL`은 `NEXT_PUBLIC_`이 없는 서버 전용
  변수다. API의 `items`를 UI `posts`로 경계에서 변환하고, cursor는 백엔드
  소유 opaque token으로 취급해 해석·생성·수정 없이 `URLSearchParams`에 넣는다.
  `/`는 동적 렌더링해 production build가 실행 중인 Spring API에 의존하지
  않게 한다.
- 기능 경계: 인증과 댓글 쓰기 API가 없으므로 댓글은 읽기 전용이다.
  `isOwner=true`여도 삭제 버튼을 표시하지 않고 작성·삭제 Server Action을 현재
  화면에서 import하지 않는다.
- 보존 결정: `lib/supabase/`, `supabase/`, migration/seed, dependencies, 기존
  댓글 Server Action은 참고용으로 삭제하지 않는다. Supabase Proxy는 starter
  `/auth`와 `/protected` 경로에만 적용해 MiniFeed 제품 읽기에서 Supabase
  네트워크 요청이 발생하지 않게 한다.
- 선택한 이유: 현재 CORS와 백엔드 지원 범위를 지키면서 서버 전용 내부 주소,
  기존 UI와 페이지 상태, 검증된 더 보기 상호작용을 가장 작은 변경으로
  유지한다.
- 단점 또는 대가: 댓글 쓰기와 인증을 제공할 수 없고, 배포 시 Next.js 서버가
  Spring API에 접근할 수 있는 별도 네트워크 구성이 필요하다.
- 향후 변경 조건: 백엔드에 인증·세션과 명시적인 댓글 mutation 계약이 생기면
  Server Action 경계에서 권한 모델과 쓰기 UI를 다시 설계한다.
- 영향 파일: `lib/minifeed/data.ts`, `lib/minifeed/env.ts`, `app/`,
  `components/minifeed/`, `lib/supabase/proxy.ts`, `.env.example`
