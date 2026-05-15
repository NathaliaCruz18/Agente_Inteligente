import {
  Button,
  Calendar,
  Label,
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "arxatec-ui";
import { cn } from "@/utilities/class";
import { format } from "date-fns-tz/format";
import { es } from "date-fns/locale/es";
import { ChevronDown } from "lucide-react";

interface Props {
  date?: Date;
  onDateChange: (date: Date | undefined) => void;
}

export const DatePicker = ({ date, onDateChange }: Props) => {
  return (
    <div className="flex w-full flex-col">
      <Label htmlFor="date" className="mb-2 items-center flex gap-1">
        Fecha
        <span className="text-xs text-muted-foreground font-normal">
          (Opcional)
        </span>
      </Label>
      <Popover>
        <PopoverTrigger asChild>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className={cn(
              "w-full border text-left justify-between bg-card border-input text-muted-foreground",
              date && "text-foreground"
            )}
          >
            {date
              ? format(date, "dd 'de' MMMM 'del' yyyy", { locale: es })
              : "Seleccionar fecha"}
            <ChevronDown className="size-4" />
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-auto overflow-hidden p-0" align="end">
          <Calendar
            mode="single"
            selected={date}
            onSelect={onDateChange}
            defaultMonth={date || new Date()}
          />
        </PopoverContent>
      </Popover>
    </div>
  );
};
