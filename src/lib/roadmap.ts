import type { Post } from "./chronicle";
const stages = [
  {
    id: "foundations",
    title: "Linux & networking",
    description:
      "Get comfortable with the shell, files, processes, and connections.",
    query: "Linux",
    pattern: /\b(linux|bash|shell|network|dns)\b/i,
  },
  {
    id: "version-control",
    title: "Git & collaboration",
    description:
      "Follow changes, work with branches, and build a useful history.",
    query: "Git",
    pattern: /\b(git|github|branch|version control|jira)\b/i,
  },
  {
    id: "containers",
    title: "Containers",
    description:
      "Package applications and understand images, networks, and volumes.",
    query: "Docker",
    pattern: /\b(docker|container)\b/i,
  },
  {
    id: "delivery",
    title: "CI/CD & automation",
    description:
      "Connect source code to repeatable builds, tests, and deployments.",
    query: "CI/CD",
    pattern: /\b(jenkins|ci\/cd|cicd|pipeline|automation)\b/i,
  },
  {
    id: "cloud",
    title: "Cloud & orchestration",
    description:
      "Explore cloud infrastructure, Kubernetes, and infrastructure as code.",
    query: "AWS",
    pattern:
      /\b(aws|cloud|ec2|kubernetes|terraform|monitoring|observability)\b/i,
  },
  {
    id: "further",
    title: "Further field notes",
    description: "Keep exploring the experiments that connect the dots.",
    query: "",
    pattern: /.*/,
  },
];
export function buildRoadmap(posts: Post[]) {
  const groups = stages.map((s) => ({ ...s, posts: [] as Post[] }));
  const seen = new Set<string>();
  for (const post of [...posts].sort(
    (a, b) =>
      new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime() ||
      a.slug.localeCompare(b.slug),
  )) {
    if (seen.has(post.slug)) continue;
    seen.add(post.slug);
    const titleStage = groups.find((s) => s.pattern.test(post.title));
    // Prefer a title match; broad category/tag labels are only a fallback.
    const stage =
      titleStage?.id !== "further"
        ? titleStage
        : groups.find((s) =>
            s.pattern.test(
              [...(post.categories || []), ...(post.tags || [])].join(" "),
            ),
          );
    (stage || groups[groups.length - 1]).posts.push(post);
  }
  return groups.filter((s) => s.id !== "further" || s.posts.length);
}
