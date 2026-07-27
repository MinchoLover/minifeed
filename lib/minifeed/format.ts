const koreanDateTimeParts = new Intl.DateTimeFormat("en-US", {
  year: "numeric",
  month: "numeric",
  day: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
  timeZone: "Asia/Seoul",
});

export function formatPostDate(value: string) {
  const parts = new Map(
    koreanDateTimeParts
      .formatToParts(new Date(value))
      .map((part) => [part.type, part.value]),
  );
  const year = parts.get("year");
  const month = parts.get("month");
  const day = parts.get("day");
  const hour = parts.get("hour");
  const minute = parts.get("minute");

  if (!year || !month || !day || !hour || !minute) {
    throw new RangeError("Unable to format post date");
  }

  return `${year}. ${Number(month)}. ${Number(day)}. ${hour.padStart(2, "0")}:${minute.padStart(2, "0")}`;
}

export function formatUsername(value: string) {
  if (/^guest-[0-9a-f]{32}$/i.test(value)) {
    return value.slice(0, 12);
  }
  return value;
}
