import { formatDate } from "date-fns";
import React, { useEffect, useState } from "react";
import { marked } from "marked";

interface Props {
  sent_name: string;
  created_at: Date;
  content: string;
}

const ThinkingAnimation = () => {
  const [dots, setDots] = useState(1);

  useEffect(() => {
    const interval = setInterval(() => {
      setDots((prev) => (prev < 4 ? prev + 1 : 1));
    }, 500);
    return () => clearInterval(interval);
  }, []);

  return <span>Trabajando{".".repeat(dots)}</span>;
};

export const Message: React.FC<Props> = ({
  sent_name,
  created_at,
  content,
}) => {
  return (
    <div className="flex space-x-3 items-start mb-4">
      <div className="flex-col flex-1">
        <div className="flex items-center justify-start gap-2 mb-1">
          <h1 className="text-sm font-medium text-primary">{sent_name}</h1>
          <p className="text-xs text-muted-foreground">
            {formatDate(created_at, "HH:mm")}
          </p>
        </div>

        <div className="flex-1 min-w-0 ">
          <div className=" rounded-md bg-accent p-2 relative group">
            {content === "Pensando..." ? (
              <div className="text-sm leading-relaxed prose w-full max-w-full text-muted-foreground!">
                <ThinkingAnimation />
              </div>
            ) : (
              <div
                className="text-sm leading-relaxed prose w-full max-w-full text-muted-foreground!"
                dangerouslySetInnerHTML={{
                  __html: marked.parse(content) as string,
                }}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
