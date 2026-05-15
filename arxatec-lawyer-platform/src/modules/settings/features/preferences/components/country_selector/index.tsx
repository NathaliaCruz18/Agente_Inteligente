import {
  Label,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "arxatec-ui";
import { Country, CountryLabel } from "@/types";
import { useController, useFormContext } from "react-hook-form";
import type { PreferencesFormValues } from "../../types";

export const CountrySelector = () => {
  const { control } = useFormContext<PreferencesFormValues>();
  const { field } = useController({ control, name: "country" });

  const countryValues = Object.values(Country) as string[];
  const selectedValue =
    typeof field.value === "string" && countryValues.includes(field.value)
      ? field.value
      : undefined;

  return (
    <div>
      <Label className="mb-2 block">País</Label>
      <Select
        key={`country-${selectedValue ?? "empty"}`}
        value={selectedValue}
        onValueChange={field.onChange}
      >
        <SelectTrigger className="w-full" size="sm">
          <SelectValue placeholder="Selecciona un país" />
        </SelectTrigger>
        <SelectContent>
          {Object.entries(Country).map(([key]) => (
            <SelectItem key={key} value={key}>
              {CountryLabel[key as Country]}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
};
