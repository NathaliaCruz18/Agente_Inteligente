import { marked } from "marked";
import { cn } from "@/utilities";

interface Props {
  content: string;
  className?: string;
}

export const MarkdownContent: React.FC<Props> = ({ content, className }) => (
  <div
    className={cn(
      "text-sm leading-relaxed prose w-full max-w-full",
      className,
    )}
    dangerouslySetInnerHTML={{ __html: marked.parse(content) as string }}
  />
);
