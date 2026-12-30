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
import commandData from "../../shared/commands.json";
export const commands = commandData as CommandEntry[];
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
