import { Calendar } from "arxatec-ui";
import { format } from "date-fns";
import { es } from "date-fns/locale";

interface Props {
  date: Date | undefined;
  setDate: (date: Date) => void;
}

export const SelectorDayCalendar: React.FC<Props> = ({ date, setDate }) => {
  return (
    <Calendar
      mode="single"
      selected={date}
      onSelect={(value: Date | undefined) => {
        if (!value) return;
        setDate(value as Date);
      }}
      classNames={{
        caption_label: "text-sm lowercase font-normal",
      }}
      formatters={{
        formatCaption: (month) =>
          date
            ? format(date, "dd 'de' MMMM 'del' yyyy", { locale: es })
            : format(month, "MMMM 'del' yyyy", { locale: es }),
      }}
      className="rounded-md w-full border border-muted [--cell-size:--spacing(7)] md:[--cell-size:--spacing(7)] lowercase"
      buttonVariant="ghost"
    />
  );
};
