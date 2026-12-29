export const commandTopics = ["Linux", "Docker", "Git", "Kubernetes"] as const;
export type CommandTopic = (typeof commandTopics)[number];
export interface CommandEntry {
  id: string;
  topic: CommandTopic;
  title: string;
  command: string;
  description: string;
  note?: string;
  docs: string;
}
const linux = "https://man7.org/linux/man-pages/";
const docker = "https://docs.docker.com/reference/cli/docker/";
const git = "https://git-scm.com/docs/";
const kube = "https://kubernetes.io/docs/reference/kubectl/quick-reference/";
export const commands: CommandEntry[] = [
  {
    id: "working-directory",
    topic: "Linux",
    title: "Find your place",
    command: "pwd",
    description: "Print the absolute path of your current working directory.",
    docs: linux + "man1/pwd.1.html",
  },
  {
    id: "list-files",
    topic: "Linux",
    title: "Inspect a directory",
    command: "ls -lah",
    description:
      "List files, including hidden entries, with permissions and readable sizes.",
    docs: linux + "man1/ls.1.html",
  },
  {
    id: "disk-space",
    topic: "Linux",
    title: "Check disk space",
    command: "df -h",
    description: "Show used and available space on mounted filesystems.",
    docs: linux + "man1/df.1.html",
  },
  {
    id: "directory-size",
    topic: "Linux",
    title: "Measure a directory",
    command: "du -sh ./",
    description: "Summarize the disk space used by the current directory.",
    note: "Large directory trees can take time to scan.",
    docs: linux + "man1/du.1.html",
  },
  {
    id: "processes",
    topic: "Linux",
    title: "List running processes",
    command: "ps aux",
    description:
      "Inspect processes across users, including CPU and memory usage.",
    docs: linux + "man1/ps.1.html",
  },
  {
    id: "listening-ports",
    topic: "Linux",
    title: "Find listening TCP ports",
    command: "ss -ltn",
    description: "Show listening TCP sockets with numeric addresses and ports.",
    note: "Available on Linux systems with iproute2 installed.",
    docs: linux + "man8/ss.8.html",
  },
  {
    id: "docker-containers",
    topic: "Docker",
    title: "See every container",
    command: "docker ps -a",
    description:
      "List running and stopped containers, their images, and their status.",
    docs: docker + "container/ls/",
  },
  {
    id: "docker-images",
    topic: "Docker",
    title: "Inspect local images",
    command: "docker image ls",
    description: "List images stored in your local Docker daemon.",
    docs: docker + "image/ls/",
  },
  {
    id: "docker-logs",
    topic: "Docker",
    title: "Read recent container logs",
    command: "docker logs --tail 100 CONTAINER",
    description:
      "Read the last 100 lines from a container’s standard output and error.",
    note: "Replace CONTAINER with a container name or ID.",
    docs: docker + "container/logs/",
  },
  {
    id: "docker-stats",
    topic: "Docker",
    title: "Take a resource snapshot",
    command: "docker stats --no-stream",
    description:
      "Show a single snapshot of running containers’ resource usage.",
    docs: docker + "container/stats/",
  },
  {
    id: "docker-networks",
    topic: "Docker",
    title: "List container networks",
    command: "docker network ls",
    description: "Inspect the networks known to the Docker daemon.",
    docs: docker + "network/ls/",
  },
  {
    id: "docker-volumes",
    topic: "Docker",
    title: "List persistent volumes",
    command: "docker volume ls",
    description: "See named volumes without changing or deleting their data.",
    docs: docker + "volume/ls/",
  },
  {
    id: "git-status",
    topic: "Git",
    title: "Review your working tree",
    command: "git status --short",
    description:
      "Show modified, staged, and untracked files in a compact format.",
    docs: git + "git-status",
  },
  {
    id: "git-history",
    topic: "Git",
    title: "Read the recent history",
    command: "git log --oneline -10",
    description:
      "Display the ten most recent commits with short IDs and subjects.",
    docs: git + "git-log",
  },
  {
    id: "git-diff",
    topic: "Git",
    title: "Review unstaged edits",
    command: "git diff",
    description:
      "Compare tracked files in your working tree against the index.",
    docs: git + "git-diff",
  },
  {
    id: "git-staged",
    topic: "Git",
    title: "Review the next commit",
    command: "git diff --staged",
    description: "Compare staged changes against HEAD before making a commit.",
    docs: git + "git-diff",
  },
  {
    id: "git-branches",
    topic: "Git",
    title: "Inspect local branches",
    command: "git branch -vv",
    description:
      "List local branches with their latest commits and configured upstreams.",
    docs: git + "git-branch",
  },
  {
    id: "git-files",
    topic: "Git",
    title: "List tracked files",
    command: "git ls-files",
    description: "Show files tracked in the current repository’s index.",
    docs: git + "git-ls-files",
  },
  {
    id: "kube-context",
    topic: "Kubernetes",
    title: "Check your cluster context",
    command: "kubectl config current-context",
    description: "Print the active context before inspecting a cluster.",
    docs: kube,
  },
  {
    id: "kube-pods",
    topic: "Kubernetes",
    title: "Inspect pods",
    command: "kubectl get pods -o wide",
    description: "List pods in the current namespace with node and IP details.",
    docs: kube,
  },
  {
    id: "kube-services",
    topic: "Kubernetes",
    title: "Inspect services",
    command: "kubectl get services",
    description:
      "List services in the current namespace and their exposed ports.",
    docs: kube,
  },
  {
    id: "kube-describe",
    topic: "Kubernetes",
    title: "Investigate a pod",
    command: "kubectl describe pod POD_NAME",
    description: "Read detailed pod status and related events.",
    note: "Replace POD_NAME and confirm the current context and namespace.",
    docs: kube,
  },
  {
    id: "kube-logs",
    topic: "Kubernetes",
    title: "Read pod logs",
    command: "kubectl logs POD_NAME --tail=100",
    description: "Read recent logs from a pod in the current namespace.",
    note: "Replace POD_NAME. Use -c CONTAINER for a specific container in a multi-container pod.",
    docs: kube,
  },
  {
    id: "kube-namespaces",
    topic: "Kubernetes",
    title: "Explore namespaces",
    command: "kubectl get namespaces",
    description: "List namespaces available to your Kubernetes account.",
    docs: kube,
  },
];
export function filterCommands(query: string, topic: string) {
  const terms = query.toLowerCase().trim().split(/\s+/).filter(Boolean);
  return commands.filter(
    (c) =>
      (!topic || c.topic === topic) &&
      terms.every((term) =>
        `${c.title} ${c.command} ${c.description} ${c.topic}`
          .toLowerCase()
          .includes(term),
      ),
  );
}
