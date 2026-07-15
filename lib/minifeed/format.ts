const koreanDateTime = new Intl.DateTimeFormat("ko-KR", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "Asia/Seoul",
});

export function formatPostDate(value: string) {
  return koreanDateTime.format(new Date(value));
}

export function formatUsername(value: string) {
  if (/^guest-[0-9a-f]{32}$/i.test(value)) {
    return value.slice(0, 12);
  }
  return value;
}
