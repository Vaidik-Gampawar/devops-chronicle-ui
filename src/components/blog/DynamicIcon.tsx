import type { LucideProps } from "lucide-react";
import { categoryIcon } from "@/lib/category-icons";
interface DynamicIconProps extends LucideProps {
  iconName: string;
}
export default function DynamicIcon({ iconName, ...props }: DynamicIconProps) {
  const Icon = categoryIcon(iconName);
  return <Icon {...props} />;
}
