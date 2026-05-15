import { useForm, type Resolver } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { CreateEventType } from "../../types";
import { createEventSchema } from "../../schemas";
import { CALENDAR_COLORS } from "@/types";

export const useCreateEventForm = () => {
  const form = useForm<CreateEventType>({
    resolver: zodResolver(createEventSchema) as Resolver<CreateEventType>,
    defaultValues: {
      title: "",
      start_time: "10:30",
      end_time: "11:30",
      location: "",
      description: "",
      color: CALENDAR_COLORS.GRAY,
      date: new Date(),
      reminder_minutes: 30,
      case_id: undefined,
    },
  });

  return form;
};
