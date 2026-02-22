import React from "react";
import * as LucideIcons from "lucide-react";

interface DynamicIconProps extends React.SVGProps<SVGSVGElement> {
  iconName: string;
}

export default function DynamicIcon({ iconName, ...props }: DynamicIconProps) {
  // Try to find the icon inside the Lucide object dynamically. 
  // Cast to any to safely navigate the huge icon object payload.
  const IconComponent = (LucideIcons as any)[iconName];

  // If the string typed didn't match a valid icon, return a fallback generic Folder icon.
  if (!IconComponent) {
    const Fallback = LucideIcons.Folder;
    return <Fallback {...props} />;
  }

  return <IconComponent {...props} />;
}
