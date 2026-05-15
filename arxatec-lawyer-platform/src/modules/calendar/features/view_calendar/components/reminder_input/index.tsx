import { InfoTooltip, Input, Label } from "arxatec-ui";
import type { FieldErrors, UseFormRegister } from "react-hook-form";
import type { CreateEventType } from "../../types";
import { cn } from "@/utilities";

interface Props {
  register: UseFormRegister<CreateEventType>;
  errors: FieldErrors<CreateEventType>;
}
export const ReminderInput: React.FC<Props> = ({ register, errors }) => {
  return (
    <div>
      <Label className="flex items-center gap-2">
        Recordatorio
        <InfoTooltip info="Se te enviara una notificación antes de que comience el evento según el tiempo ingresado." />
      </Label>
      <div className="flex items-stretch gap-2 mt-[3px]">
        <Input
          size="sm"
          type="number"
          placeholder="Ej. 10"
          {...register("reminder_minutes")}
          className={cn(errors.reminder_minutes && "border-rose-500/10 border")}
        />
        <div className="text-xs text-muted-foreground bg-accent rounded-md px-2 py-2 w-fit h-max">
          minutos
        </div>
      </div>
      {errors.reminder_minutes && (
        <p className="text-rose-500 text-sm mt-1">
          {errors.reminder_minutes.message}
        </p>
      )}
    </div>
  );
};
