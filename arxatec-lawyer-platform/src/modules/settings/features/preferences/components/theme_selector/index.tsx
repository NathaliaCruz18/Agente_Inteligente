import { Label, RadioGroup } from "arxatec-ui";
import type { Theme } from "@/types/user";
import { Monitor, Moon, Sun } from "lucide-react";
import { useController, useFormContext } from "react-hook-form";
import { CardTheme } from "../card_theme";
import type { PreferencesFormValues } from "../../types";

const themes = [
  {
    id: "dark",
    value: "dark",
    icon: Moon,
    title: "Tema oscuro",
    description:
      "Diseñado para largas sesiones y una experiencia visual más relajada.",
    image: "/images/theme-dark.jpg",
  },
  {
    id: "light",
    value: "light",
    icon: Sun,
    title: "Tema claro",
    description:
      "Máxima claridad y contraste para una lectura cómoda durante el día.",
    image: "/images/theme-light.jpg",
  },
  {
    id: "system",
    value: "system",
    icon: Monitor,
    title: "Tema del sistema",
    description:
      "Cambia entre modo claro y oscuro siguiendo las preferencias del sistema.",
    image: "/images/theme-system.jpg",
  },
];

export const ThemeSelector = () => {
  const { control } = useFormContext<PreferencesFormValues>();
  const { field } = useController({
    control,
    name: "theme",
    defaultValue: undefined as Theme | undefined,
  });

  return (
    <div>
      <Label>Apariencia</Label>
      <RadioGroup
        value={field.value || undefined}
        onValueChange={field.onChange}
      >
        <div className="grid grid-cols-1 md:grid-cols-3 items-center gap-2 mt-2">
          {themes.map((theme) => (
            <CardTheme key={theme.id} {...theme} />
          ))}
        </div>
      </RadioGroup>
    </div>
  );
};
