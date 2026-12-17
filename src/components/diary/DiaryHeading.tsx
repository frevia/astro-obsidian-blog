import { useEffect, useState } from "react";
import { formatSiteDate, parseYMDAsUTC } from "@/utils/calendarDate";
import { relativeDay } from "./diaryDates";

interface Props {
  date: string;
  hideYear: boolean;
  time?: string;
}

export default function DiaryHeading({ date, hideYear, time }: Props) {
  const day = parseYMDAsUTC(date);
  const [year, month, dayOfMonth] = date.split("-").map(Number);
  const label = `${hideYear ? "" : year + " 年 "}${month} 月 ${dayOfMonth} 日`;
  const weekday = formatSiteDate(day, "zh-CN", { weekday: "short" });
  // The static feed gets the same local-day enhancement from DiaryFeed.
  const [relative, setRelative] = useState("");
  useEffect(() => setRelative(relativeDay(date)), [date]);

  return (
    <header className="notes-heading">
      <h2 id={`date-${date}`} className="diary-date-accent">
        <time dateTime={date} data-diary-date={date} data-label={label}>
          {relative || label}
        </time>
      </h2>
      <span>{weekday}</span>
      {time && <time dateTime={`${date}T${time}`}>{time}</time>}
    </header>
  );
}
