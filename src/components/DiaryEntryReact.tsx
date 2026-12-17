import React from "react";
import TimelineItemReact from "./TimelineItemReact";
import DiaryHeading from "./diary/DiaryHeading";
import TwikooThread from "./TwikooThread";
import { withBase } from "@/utils/withBase";
import type { TimeBlock } from "./diary/types";

export type { TimeBlock } from "./diary/types";

export interface DiaryEntryProps {
  date: string;
  hideYear?: boolean;
  timeBlocks: TimeBlock[];
}

const DiaryEntryReact: React.FC<DiaryEntryProps> = ({
  date,
  hideYear = false,
  timeBlocks,
}) => {
  const threadKey = `twikoo-diary-${date}`;
  const threadPath = withBase(`/diary/${date}`);

  return (
    <div className="date-group notes-conversation" data-pagefind-weight="2">
      <DiaryHeading
        date={date}
        hideYear={hideYear}
        time={timeBlocks[0]?.time}
      />

      <div className="notes-day-body">
        <div
          id={`content-${date}`}
          className="space-y-0"
          role="group"
          aria-labelledby={`date-${date}`}
        >
          {timeBlocks.map((block, index) => (
            <TimelineItemReact
              key={`${date}-${block.time}-${index}`}
              time={block.time}
              date={date}
              text={block.text}
              postText={block.postText}
              relatedPostLink={block.relatedPostLink}
              images={block.images}
              htmlContent={block.htmlContent}
              movieData={block.movieData}
              tvData={block.tvData}
              bookData={block.bookData}
              musicData={block.musicData}
              footnoteHtml={block.footnoteHtml}
            />
          ))}
        </div>
        <TwikooThread
          threadKey={threadKey}
          path={threadPath}
          mode="inline"
          timestamp={`${date} ${timeBlocks[0]?.time ?? ""}`}
        />
      </div>
    </div>
  );
};

export default DiaryEntryReact;
