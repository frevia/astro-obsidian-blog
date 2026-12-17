import type { CollectionEntry } from "astro:content";
import { classifyCoverOrientation } from "@/components/post-list/coverPresentation";
import { getBlogSection } from "@/utils/blogSection";

// Input is already filtered and sorted by publication date, newest first.
export function selectHomePosts(publishedPosts: CollectionEntry<"blog">[]) {
  const featuredPost =
    publishedPosts.find(post => post.data.homeLead) ??
    publishedPosts.find(
      post =>
        getBlogSection(post) === "travel" &&
        classifyCoverOrientation(post.data.cover) === "landscape"
    ) ??
    publishedPosts[0];
  const remaining = publishedPosts.filter(post => post.id !== featuredPost?.id);
  const recentPosts = remaining.slice(0, 5);
  const archive = remaining.slice(recentPosts.length);
  const postsBySection = Map.groupBy(archive, getBlogSection);
  const leadSection = featuredPost && getBlogSection(featuredPost);
  const highlightedPosts = (["articles", "books", "media", "travel"] as const)
    .filter(section => section !== leadSection)
    .flatMap(section => {
      const posts = postsBySection.get(section);
      const post = posts?.find(post => post.data.cover) ?? posts?.[0];
      return post ? [{ post, section }] : [];
    });
  const highlightedIds = new Set(highlightedPosts.map(({ post }) => post.id));
  const footprintCandidates = archive.filter(
    post => !highlightedIds.has(post.id)
  );
  return { featuredPost, recentPosts, highlightedPosts, footprintCandidates };
}
