import type { BlogSection } from "@/utils/blogSection";

export interface UIStrings {
  nav: {
    home: string;
    posts: string;
    wiki: string;
    tags: string;
    about: string;
    archives: string;
    search: string;
    fragments: string;
    footprint: string;
    footprintMap: string;
    album: string;
    feeds: string;
    mainLabel: string;
    mobileLabel: string;
    rssFeed: string;
    travelAlbum: string;
    recentComments: string;
  };
  post: {
    publishedAt: string;
    updatedAt: string;
    sharePostIntro: string;
    sharePostOn: string;
    sharePostViaEmail: string;
    tagLabel: string;
    backToTop: string;
    goBack: string;
    editPage: string;
    previousPost: string;
    nextPost: string;
    continueSeries: string;
    relatedPosts: string;
    tocTitle: string;
    journalContents: string;
    articleContents: string;
    copyCode: string;
    copiedCode: string;
    copyCodeFailed: string;
    wikilinksTitle: string;
    wikilinksOutgoing: string;
    wikilinksBacklinks: string;
    originalPublishedAt: string;
    collectedAt: string;
    publishedMeta: string;
    collectedMeta: string;
    commentsMissingTwikoo: string;
  };
  pagination: {
    prev: string;
    next: string;
    page: string;
    navLabel: string;
  };
  home: {
    socialLinks: string;
    featured: string;
    recentPosts: string;
    allPosts: string;
  };
  footer: {
    copyright: string;
    allRightsReserved: string;
    contactMe: string;
  };
  pages: {
    tagTitle: string;
    tagDesc: string;
    tagsTitle: string;
    tagsDesc: string;
    postsTitle: string;
    postsDesc: string;
    archivesTitle: string;
    archivesDesc: string;
    archivesTooltip: string;
    searchTitle: string;
    searchDesc: string;
    searchTooltip: string;
    searchBrowserTitle: string;
    notFoundBrowserTitle: string;
    postsAllTitle: string;
    postsTagNavTitle: string;
    postsTagCount: string;
    blogSections: Record<
      | "label"
      | "all"
      | "empty"
      | "screen"
      | "audio"
      | "tripDate"
      | "travelMap"
      | BlogSection,
      string
    >;
    tagPageTitle: string;
    tagPageTitleWithName: string;
    tagPageTitleCompact: string;
    tagPageDesc: string;
    tagsIntroTitle: string;
    tagsIntroDesc: string;
    tagsBrowseByTopic: string;
    tagsFindContent: string;
    tagsCloudSystem: string;
    tagsEmptyTitle: string;
    tagsEmptyDesc: string;
    archivesPostCount: string;
    archivesSortByPublished: string;
    archivesMonthNames: string[];
  };
  a11y: {
    skipToContent: string;
    breadcrumbs: string;
    openMenu: string;
    closeMenu: string;
    toggleTheme: string;
    searchPlaceholder: string;
    noResults: string;
    goToPreviousPage: string;
    goToNextPage: string;
    themeLight: string;
    themeDark: string;
    themeAuto: string;
  };
  notFound: {
    title: string;
    message: string;
    goHome: string;
  };
  search: {
    placeholder: string;
    close: string;
    clear: string;
    submit: string;
    results: string;
    noResults: string;
    error: string;
    retry: string;
  };
  lightbox: {
    open: string;
    preview: string;
    close: string;
    zoomIn: string;
    zoomOut: string;
    previous: string;
    next: string;
  };
}
