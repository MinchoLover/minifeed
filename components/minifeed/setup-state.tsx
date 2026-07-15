import { Settings2 } from "lucide-react";

export function SetupState() {
  return (
    <section className="py-20 text-center" role="status">
      <Settings2
        aria-hidden="true"
        className="mx-auto mb-4 h-8 w-8 text-muted-foreground"
      />
      <h1 className="text-xl font-semibold">Supabase 연결이 필요합니다</h1>
      <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted-foreground">
        개발 환경의 <code>.env.local</code>에 공개 URL과 publishable key를
        설정한 뒤 서버를 다시 시작해 주세요.
      </p>
    </section>
  );
}
