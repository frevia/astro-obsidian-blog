import { parseYMDAsUTC, toSiteYMD } from "@/utils/calendarDate";

export function relativeDay(date: string, today = toSiteYMD(new Date())) {
  const elapsed =
    parseYMDAsUTC(today).getTime() - parseYMDAsUTC(date).getTime();
  return ["今天", "昨天", "前天"][elapsed / 86400000] ?? "";
}

export function diaryQuarter({ id }: { id: string }) {
  const [year, month] = id.split("/").pop()!.split("-");
  return `${year}-Q${Math.ceil(Number(month) / 3)}`;
}

export function diaryQuarters(entries: { id: string }[]) {
  return [...new Set(entries.map(diaryQuarter))].sort().reverse();
}
