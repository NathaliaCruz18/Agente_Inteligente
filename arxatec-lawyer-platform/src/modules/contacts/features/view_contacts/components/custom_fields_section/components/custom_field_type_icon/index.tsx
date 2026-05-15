import type { ContactCustomFieldItem } from "@/types";
import {
  Calendar,
  CheckSquare,
  Hash,
  Type,
  type LucideIcon,
} from "lucide-react";

const ICONS: Record<ContactCustomFieldItem["type"], LucideIcon> = {
  text: Type,
  number: Hash,
  date: Calendar,
  checkbox: CheckSquare,
};

export function CustomFieldTypeIcon({
  type,
  className,
}: {
  type: ContactCustomFieldItem["type"];
  className?: string;
}) {
  const Icon = ICONS[type];
  return <Icon className={className} aria-hidden />;
}
