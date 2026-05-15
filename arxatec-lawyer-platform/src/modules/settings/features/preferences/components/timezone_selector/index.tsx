import {
  Button,
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  Label,
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "arxatec-ui";
import { cn, getTimezoneOptions } from "@/utilities";
import { Check, ChevronsUpDown, SearchXIcon } from "lucide-react";
import { useMemo, useState } from "react";
import { useController, useFormContext } from "react-hook-form";
import type { PreferencesFormValues } from "../../types";

export const TimezoneSelector = () => {
  const { control } = useFormContext<PreferencesFormValues>();
  const { field } = useController({
    control,
    name: "timezone",
    defaultValue: null as string | null,
  });
  const timezoneOptions = useMemo(() => getTimezoneOptions(), []);
  const [open, setOpen] = useState(false);

  const selectedTz = timezoneOptions.find(
    (tz) => tz.id === (field.value || "")
  );
  return (
    <div>
      <Label className="mb-2 block">Zona horaria</Label>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            role="combobox"
            aria-expanded={open}
            size="sm"
            className={cn(
              "w-full justify-between font-normal h-8 bg-card",
              selectedTz ? "text-foreground" : "text-muted-foreground"
            )}
          >
            {selectedTz ? (
              <span className="flex items-center gap-3 truncate">
                <span className="shrink-0 tabular-nums text-muted-foreground">
                  {selectedTz.currentTime}
                </span>
                <span className="truncate">
                  {selectedTz.label} ({selectedTz.offset})
                </span>
              </span>
            ) : (
              "Selecciona una zona horaria"
            )}
            <ChevronsUpDown className="ml-2 size-4 shrink-0 opacity-50" />
          </Button>
        </PopoverTrigger>
        <PopoverContent
          className="w-(--radix-popover-trigger-width) p-0"
          align="start"
        >
          <Command className="h-full grid grid-rows-[1fr_auto]">
            <CommandInput
              placeholder="Buscar zona horaria..."
              className="h-9"
            />
            <CommandList>
              <CommandEmpty className="h-[300px] p-2">
                <div className="h-full flex  items-center justify-center gap-2 bg-accent rounded-md">
                  <div className="flex flex-col items-center gap-2">
                    <SearchXIcon className="size-7" />
                    <p className="text-sm text-center">
                      No se encontraron zonas
                      <br /> horarias.
                    </p>
                  </div>
                </div>
              </CommandEmpty>
              <CommandGroup>
                {timezoneOptions.map((tz) => (
                  <CommandItem
                    key={tz.id}
                    value={`${tz.id} ${tz.label} ${tz.offset}`}
                    onSelect={() => {
                      field.onChange(tz.id);
                      setOpen(false);
                    }}
                  >
                    <span className="flex items-center gap-3 w-full">
                      <span className="w-14 shrink-0 tabular-nums text-muted-foreground text-left">
                        {tz.currentTime}
                      </span>
                      <span>
                        {tz.label} ({tz.offset})
                      </span>
                    </span>
                    <Check
                      className={cn(
                        "ml-auto size-4 shrink-0",
                        field.value === tz.id ? "opacity-100" : "opacity-0"
                      )}
                    />
                  </CommandItem>
                ))}
              </CommandGroup>
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>
    </div>
  );
};
