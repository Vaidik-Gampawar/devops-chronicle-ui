import { useQuery } from "@tanstack/react-query";

export interface Post {
  _id?: string;
  __v?: number;
  updatedAt?: string;
  description?: string;
  status?: "draft" | "published" | "scheduled";
  publishAt?: string | null;
  kind?: "article" | "project";
  series?: { title: string; slug: string; order: number };
  caseStudy?: {
    repositoryUrl?: string;
    demoUrl?: string;
    architectureImage?: string;
    architecture?: string;
    deployment?: string;
    challenges?: string;
    lessons?: string;
    outcomes?: string;
  };
  title: string;
  content: string;
  categories: string[];
  createdAt: string;
  readTime?: string;
  featuredImage?: string;
  slug: string;
  tags?: string[];
}
export interface Category {
  slug?: string;
  name: string;
  description: string;
  icon: string;
  count?: number;
}
export interface Profile {
  name: string;
  bio?: string;
  role?: string;
  profileImage?: string;
  socials?: {
    github?: string;
    twitter?: string;
    linkedin?: string;
    email?: string;
  };
  skills?: { name: string; percentage: number }[];
  journey?: { date: string; title: string; description: string }[];
}
export class ResourceError extends Error {
  constructor(
    message: string,
    public status: number,
  ) {
    super(message);
    this.name = "ResourceError";
  }
}
export async function fetchResource<T>(
  path: string,
  signal?: AbortSignal,
): Promise<T> {
  const response = await fetch(
    `${import.meta.env.VITE_API_URL || ""}/api/${path}`,
    { signal },
  );
  if (!response.ok)
    throw new ResourceError(
      "We couldn’t load this content. Please try again.",
      response.status,
    );
  return response.json();
}
export interface PostPage {
  posts: Post[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}
export interface PostListOptions {
  enabled?: boolean;
  page?: number;
  limit?: number;
  category?: string;
  search?: string;
  kind?: "article" | "project";
}
export function postPagePath(options: PostListOptions = {}) {
  const query = new URLSearchParams({
    page: String(options.page || 1),
    limit: String(options.limit || 9),
    summary: "1",
  });
  for (const key of ["category", "search", "kind"] as const)
    if (options[key]) query.set(key, options[key]!);
  return `posts?${query}`;
}
export function usePostPage(options: PostListOptions = {}) {
  return useQuery({
    queryKey: [
      "postPage",
      options.page || 1,
      options.limit || 9,
      options.category || "",
      options.search || "",
      options.kind || "",
    ],
    queryFn: ({ signal }) =>
      fetchResource<PostPage>(postPagePath(options), signal),
    enabled: options.enabled !== false,
    staleTime: 60000,
    retry: 1,
  });
}
export function usePosts() {
  return useQuery({
    queryKey: ["publishedPosts"],
    queryFn: async ({ signal }) => {
      const first = await fetchResource<PostPage>(
        postPagePath({ limit: 50 }),
        signal,
      );
      const posts = [...first.posts];
      for (let page = 2; page <= first.totalPages; page++) {
        const next = await fetchResource<PostPage>(
          postPagePath({ page, limit: 50 }),
          signal,
        );
        posts.push(...next.posts);
      }
      return [...new Map(posts.map((post) => [post.slug, post])).values()];
    },
    staleTime: 60000,
    retry: 1,
  });
}
export function useCategories() {
  return useQuery({
    queryKey: ["categories"],
    queryFn: ({ signal }) => fetchResource<Category[]>("categories", signal),
    staleTime: 60000,
    retry: 1,
  });
}
export function useProfile() {
  return useQuery({
    queryKey: ["aboutProfile"],
    queryFn: ({ signal }) => fetchResource<Profile>("about", signal),
    staleTime: 60000,
    retry: 1,
  });
}
export function excerpt(content = "") {
  return content
    .replace(/```[\s\S]*?```/g, "")
    .replace(/!\[[^\]]*\]\([^)]*\)/g, "")
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/[#*`>_~]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 160);
}
export function postCard(post: Post) {
  return {
    title: post.title,
    description: post.description || excerpt(post.content),
    categories: post.categories || [],
    date: new Date(post.createdAt).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    }),
    readTime: post.readTime || "5 min read",
    image: post.featuredImage,
    slug: `/${post.kind === "project" ? "projects" : "blog"}/${post.slug}`,
  };
}
export const topics: Category[] = [
  {
    name: "Linux",
    description: "Where it all starts. Shells, servers, and the command line.",
    icon: "Terminal",
  },
  {
    name: "Docker",
    description: "From ‘works on my machine’ to runs everywhere.",
    icon: "Container",
  },
  {
    name: "Kubernetes",
    description: "Orchestrating containers. Making sense of the cluster.",
    icon: "Network",
  },
  {
    name: "CI/CD",
    description: "Less repetition. Better pipelines. Ship with confidence.",
    icon: "GitBranch",
  },
  {
    name: "Cloud",
    description: "Building resilient infrastructure beyond localhost.",
    icon: "Cloud",
  },
  {
    name: "Terraform",
    description: "Infrastructure you can version, review, and reproduce.",
    icon: "Layers",
  },
];
export function safeUrl(url?: string) {
  if (!url) return undefined;
  const value = /^https?:\/\//i.test(url) ? url : `https://${url}`;
  try {
    const parsed = new URL(value);
    return ["http:", "https:"].includes(parsed.protocol)
      ? parsed.href
      : undefined;
  } catch {
    return undefined;
  }
}

export function postUrl(post: Pick<Post, "kind" | "slug">) {
  return `/${post.kind === "project" ? "projects" : "blog"}/${post.slug}`;
}
export function groupSeries(posts: Post[]) {
  const groups = new Map<
    string,
    { slug: string; title: string; posts: Post[] }
  >();
  for (const post of posts) {
    if (!post.series?.slug || !post.series.title) continue;
    const group = groups.get(post.series.slug) || {
      slug: post.series.slug,
      title: post.series.title,
      posts: [],
    };
    group.posts.push(post);
    groups.set(group.slug, group);
  }
  return [...groups.values()].map((group) => ({
    ...group,
    posts: group.posts.sort(
      (a, b) =>
        (a.series?.order || 1) - (b.series?.order || 1) ||
        a.slug.localeCompare(b.slug),
    ),
  }));
}
