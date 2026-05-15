import { RadioGroupItem, Image, Label } from "arxatec-ui";
import type { LucideIcon } from "lucide-react";

interface Props {
  id: string;
  value: string;
  icon: LucideIcon;
  title: string;
  description: string;
  image: string;
}
export const CardTheme: React.FC<Props> = ({
  id,
  value,
  icon: Icon,
  title,
  description,
  image,
}) => {
  return (
    <Label htmlFor={id} className="rounded-md p-2 border bg-accent block ">
      <div className="flex items-center gap-2 justify-between w-full">
        <div className="flex items-center gap-2">
          <Icon className="size-4" />
          <p className="text-sm font-medium text-foreground">{title}</p>
        </div>
        <RadioGroupItem value={value} id={id} />
      </div>
      <p className="text-sm text-muted-foreground mt-1">{description}</p>
      <Image
        className="w-full h-40 mt-4"
        classNameImage="rounded-md object-cover w-full h-full"
        src={image}
      />
    </Label>
  );
};
