import {
  BookOpen,
  Box,
  Cloud,
  Container,
  Cpu,
  Database,
  Folder,
  FolderKanban,
  GitBranch,
  Layers,
  Monitor,
  Network,
  Server,
  Settings,
  Shield,
  Terminal,
  type LucideIcon,
} from "lucide-react";
// One shared set keeps public topic cards and the editor consistent, and lets
// the bundler discard the rest of the icon library.
const icons = new Map<string, LucideIcon>(
  Object.entries({
    Terminal,
    Container,
    Cpu,
    Cloud,
    GitBranch,
    Monitor,
    FolderKanban,
    BookOpen,
    Settings,
    Database,
    Server,
    Network,
    Folder,
    Layers,
    Box,
    Shield,
  }),
);
export const categoryIconNames = [...icons.keys()];
export function categoryIcon(name: string) {
  return icons.get(name) || Folder;
}
