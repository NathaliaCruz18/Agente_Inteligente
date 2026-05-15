import {
  Popover,
  Label,
  Button,
  PopoverTrigger,
  PopoverContent,
} from "arxatec-ui";
import { Controller, type Control, type FieldErrors } from "react-hook-form";
import type { CreateEventType } from "../../types";
import { COLOR_OPTIONS, type CalendarColor } from "@/types";
import { cn } from "@/utilities";

interface Props {
  control: Control<CreateEventType>;
  errors: FieldErrors<CreateEventType>;
  watchedColor: CalendarColor;
}
export const ColorPicker: React.FC<Props> = ({
  control,
  errors,
  watchedColor,
}) => {
  return (
    <div>
      <Label className="mb-2 block">Color</Label>
      <Controller
        name="color"
        control={control}
        render={({ field }) => (
          <Popover>
            <PopoverTrigger asChild>
              <Button
                size="sm"
                variant="outline"
                className={cn(
                  "w-full justify-start text-left font-normal bg-card px-4!",
                  errors.color && "border-rose-500/10! border!"
                )}
              >
                {watchedColor &&
                COLOR_OPTIONS.find((c) => c.value === watchedColor) ? (
                  <span className="text-foreground flex items-center gap-2">
                    <div
                      className={cn(
                        "size-5 rounded-md border",
                        COLOR_OPTIONS.find((c) => c.value === watchedColor)
                          ?.color
                      )}
                    ></div>
                    {COLOR_OPTIONS.find((c) => c.value === watchedColor)?.label}
                  </span>
                ) : (
                  <span className="text-muted-foreground">
                    Seleccionar color
                  </span>
                )}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-4" align="start">
              <div className="grid grid-cols-5 gap-2">
                {COLOR_OPTIONS.map((color) => (
                  <button
                    key={color.value}
                    type="button"
                    className={cn(
                      "size-5 rounded-md border cursor-pointer",
                      color.color
                    )}
                    onClick={() => field.onChange(color.value)}
                  />
                ))}
              </div>
            </PopoverContent>
          </Popover>
        )}
      />
      {errors.color && (
        <p className="text-rose-500 text-sm mt-1">{errors.color.message}</p>
      )}
    </div>
  );
};
