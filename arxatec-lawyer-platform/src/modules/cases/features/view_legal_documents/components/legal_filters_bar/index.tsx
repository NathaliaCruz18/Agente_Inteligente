import {
  Button,
  Input,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "arxatec-ui";
import { LayoutGrid, Search, RotateCcw } from "lucide-react";
import {
  LEGAL_AREA,
  LegalAreaIcon,
  LEGAL_SOURCE,
  LEGAL_STATUS,
  SUBAREAS_BY_AREA,
} from "@/types/legal_documents";
import { cn } from "@/utilities";

interface LegalFiltersBarProps {
  search: string;
  onSearchChange: (value: string) => void;
  area: string;
  onAreaChange: (value: string) => void;
  subarea: string;
  onSubareaChange: (value: string) => void;
  source: string;
  onSourceChange: (value: string) => void;
  status: string;
  onStatusChange: (value: string) => void;
  onReset: () => void;
}

export const LegalFiltersBar: React.FC<LegalFiltersBarProps> = ({
  search,
  onSearchChange,
  area,
  onAreaChange,
  subarea,
  onSubareaChange,
  source,
  onSourceChange,
  status,
  onStatusChange,
  onReset,
}) => {
  const availableSubareas = area !== "all" ? SUBAREAS_BY_AREA[area] ?? [] : [];

  const showSubarea = area !== "all";

  return (
    <div className="mb-2">
      <div
        className={cn(
          "grid gap-2",
          "grid-cols-1",
          showSubarea
            ? "lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_minmax(0,1fr)_minmax(0,1fr)_minmax(0,1fr)_auto]"
            : "lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_minmax(0,1fr)_minmax(0,1fr)_auto]",
        )}
      >
        <div className="relative min-w-0 lg:min-w-[min(100%,12rem)]">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            size="sm"
            placeholder="Buscar por título o palabra clave..."
            className="w-full bg-background/50 pl-9"
            value={search}
            onChange={(event: React.ChangeEvent<HTMLInputElement>) =>
              onSearchChange(event.target.value)
            }
          />
        </div>

        <Select value={area} onValueChange={onAreaChange}>
          <SelectTrigger size="sm" className="min-w-0 w-full bg-background/50">
            <SelectValue placeholder="Todas las áreas" />
          </SelectTrigger>
          <SelectContent className="w-[240px]">
            <SelectItem value="all">
              <LayoutGrid className="size-4 shrink-0 text-muted-foreground" />
              Todas las áreas
            </SelectItem>
            {Object.values(LEGAL_AREA).map((item) => {
              const Icon = LegalAreaIcon[item];
              return (
                <SelectItem key={item} value={item}>
                  <Icon className="size-4 shrink-0" />
                  {item}
                </SelectItem>
              );
            })}
          </SelectContent>
        </Select>

        <div className={showSubarea ? "min-w-0" : "hidden"}>
          <Select value={subarea} onValueChange={onSubareaChange}>
            <SelectTrigger size="sm" className="min-w-0 w-full bg-background/50">
              <SelectValue placeholder="Todas las subáreas" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todas las subáreas</SelectItem>
              {availableSubareas.map((item) => (
                <SelectItem key={item} value={item}>
                  {item}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <Select value={source} onValueChange={onSourceChange}>
          <SelectTrigger size="sm" className="min-w-0 w-full bg-background/50">
            <SelectValue placeholder="Todas las fuentes" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todas las fuentes</SelectItem>
            {Object.values(LEGAL_SOURCE).map((item) => (
              <SelectItem key={item} value={item}>
                {item}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select value={status} onValueChange={onStatusChange}>
          <SelectTrigger size="sm" className="min-w-0 w-full bg-background/50">
            <SelectValue placeholder="Estado" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Cualquier estado</SelectItem>
            {Object.values(LEGAL_STATUS).map((item) => (
              <SelectItem key={item} value={item}>
                {item}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Button
          variant="outline"
          size="icon"
          className="size-8 shrink-0 justify-self-start lg:justify-self-end"
          onClick={onReset}
        >
          <RotateCcw className="size-4" />
        </Button>
      </div>
    </div>
  );
};
