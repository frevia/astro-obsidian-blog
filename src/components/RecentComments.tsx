import { useEffect, useState } from "react";
import { PUBLIC_TWIKOO_ENV_ID, PUBLIC_TWIKOO_REGION } from "astro:env/client";
import { ensureTwikooScript, type RecentComment } from "@/lib/twikoo-client";
import { commentDestination, type CommentCatalog } from "@/lib/comment-links";

export default function RecentComments({
  catalog,
  siteUrl,
}: {
  catalog: CommentCatalog;
  siteUrl: string;
}) {
  const [comments, setComments] = useState<RecentComment[]>([]);
  const [status, setStatus] = useState("loading");
  const [version, setVersion] = useState(0);
  const [limit, setLimit] = useState(20);
  useEffect(() => {
    let cancelled = false;
    setStatus("loading");
    const load = async () => {
      try {
        if (!PUBLIC_TWIKOO_ENV_ID) throw new Error("Comments unavailable");
        await ensureTwikooScript();
        if (!window.twikoo) throw new Error("Comments unavailable");
        const result = await window.twikoo.getRecentComments({
          envId: PUBLIC_TWIKOO_ENV_ID,
          region: PUBLIC_TWIKOO_REGION,
          pageSize: 100,
          includeReply: true,
        });
        if (!cancelled) {
          setComments(result);
          setStatus("ready");
        }
      } catch {
        if (!cancelled) setStatus("error");
      }
    };
    void load();
    return () => {
      cancelled = true;
    };
  }, [version]);
  return (
    <section className="px-0" aria-labelledby="page-heading">
      <header className="page-intro mb-0 pb-3">
        <div className="page-intro-row">
          <h1 id="page-heading" className="page-title">
            最近留言
          </h1>
          <button
            type="button"
            disabled={status === "loading"}
            onClick={() => setVersion(v => v + 1)}
            className="focus-outline min-h-11 min-w-11 rounded-md border border-border px-3 text-sm text-foreground-muted hover:text-accent-strong disabled:opacity-50"
          >
            刷新
          </button>
        </div>
      </header>
      {status === "loading" && (
        <p role="status" className="py-8 text-sm text-foreground-muted">
          正在加载留言…
        </p>
      )}
      {status === "error" && (
        <p role="alert" className="py-8 text-sm text-foreground-muted">
          留言暂时无法加载，请点击刷新重试。
        </p>
      )}
      {status === "ready" && comments.length === 0 && (
        <p className="py-8 text-sm text-foreground-muted">还没有留言。</p>
      )}
      {status === "ready" && comments.length > 0 && (
        <ul className="divide-y divide-border border-b border-border">
          {comments.slice(0, limit).map(comment => {
            const destination = commentDestination(
              comment.url,
              comment.id,
              catalog,
              siteUrl
            );
            const date = new Date(comment.created);
            const hasDate = !Number.isNaN(date.getTime());
            const Row = destination ? "a" : "div";
            return (
              <li key={comment.id}>
                <Row
                  href={destination?.href}
                  data-astro-reload={destination ? true : undefined}
                  className={
                    "group grid min-w-0 gap-y-2 py-4 wrap-anywhere md:grid-cols-[minmax(0,7rem)_minmax(0,1fr)_minmax(0,10rem)] md:items-baseline md:gap-x-6 md:py-5" +
                    (destination
                      ? " focus-outline rounded-sm transition-colors hover:bg-accent/5"
                      : "")
                  }
                >
                  <div className="flex flex-wrap items-baseline gap-x-3 gap-y-0.5 md:flex-col">
                    <span
                      className="text-heading max-w-[65%] min-w-0 truncate font-semibold md:max-w-full"
                      title={comment.nick || undefined}
                    >
                      {comment.nick || "访客"}
                    </span>
                    {hasDate && (
                      <time
                        className="text-xs text-foreground-muted tabular-nums"
                        dateTime={date.toISOString()}
                      >
                        {date.toLocaleDateString("zh-CN")}
                      </time>
                    )}
                  </div>
                  <p className="line-clamp-3 min-w-0 text-(length:--reading-font-size) leading-(--reading-line-height) text-foreground">
                    {comment.commentText || "[图片或附件]"}
                  </p>
                  <p className="flex min-w-0 items-baseline gap-2 text-sm text-foreground-muted">
                    {destination ? (
                      <>
                        <span className="group-hover:text-accent-strong group-focus-visible:text-accent-strong">
                          {destination.title}
                        </span>
                        <span className="shrink-0" aria-hidden="true">
                          →
                        </span>
                      </>
                    ) : (
                      "原页面已不可用"
                    )}
                  </p>
                </Row>
              </li>
            );
          })}
        </ul>
      )}
      {status === "ready" && comments.length > limit && (
        <button
          type="button"
          onClick={() => setLimit(n => n + 20)}
          className="focus-outline mx-auto mt-5 block min-h-11 rounded-md border border-border px-4 text-sm text-accent-strong"
        >
          查看更多
        </button>
      )}
      {status === "ready" &&
        comments.length >= 100 &&
        limit >= comments.length && (
          <p className="mt-6 text-center text-sm text-foreground-muted">
            仅展示最近 100 条留言
          </p>
        )}
    </section>
  );
}
