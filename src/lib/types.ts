export type ThemeChoice = "night" | "day" | "blue" | "system";

export type PostMeta = {
  slug: string;
  title: string;
  description: string;
  date: string;
  tags: string[];
};

export type Post = PostMeta & {
  content: string;
  readingTime: number;
};

export type Photo = {
  src: string;
  alt: string;
  caption: string;
  location: string;
  year: string;
  credit: string;
  license: string;
  sourceUrl: string;
  width: number;
  height: number;
};

export type SearchItem = {
  title: string;
  description: string;
  href: string;
  keywords?: string;
  type: "page" | "writing" | "note" | "visual" | "riemann";
};


