import {
  Input,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "arxatec-ui";
import { Search } from "lucide-react";
import {
  CaseCategory,
  CaseCategoryIcon,
  CaseCategoryLabel,
  CaseStatus,
  CaseStatusLabel,
  CaseUrgency,
  CaseUrgencyLabel,
} from "@/types";

interface Props {
  search: string;
  setSearch: (search: string) => void;
  category: string | undefined;
  setCategory: (category: string | undefined) => void;
  status: string | undefined;
  setStatus: (status: string | undefined) => void;
  urgency: string | undefined;
  setUrgency: (urgency: string | undefined) => void;
}

export const Filters: React.FC<Props> = ({
  search,
  setSearch,
  category,
  setCategory,
  status,
  setStatus,
  urgency,
  setUrgency,
}) => {
  return (
    <div className="flex items-center justify-between gap-2 mb-2 flex-wrap lg:flex-nowrap">
      <div className="grid gap-2 w-full">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground pointer-events-none" />
          <Input
            size="sm"
            placeholder="Buscar..."
            className="w-full pl-9"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>
      <div className="grid gap-2 lg:w-[200px] w-full">
        <Select
          key={`category-${category || "all"}`}
          value={category || undefined}
          onValueChange={(value) =>
            setCategory(value === "all" ? undefined : value)
          }
        >
          <SelectTrigger
            size="sm"
            className="lg:w-[200px] w-full"
          >
            <SelectValue placeholder="Seleccionar categoría" />
          </SelectTrigger>
          <SelectContent className="lg:w-[200px] w-full">
            {Object.values(CaseCategory).map((category) => {
              const Icon = CaseCategoryIcon[category];
              return (
                <SelectItem key={category} value={category}>
                  <Icon className="size-4" />
                  {CaseCategoryLabel[category]}
                </SelectItem>
              );
            })}
            <SelectItem value="all">Todas</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="grid gap-2 lg:w-[200px] w-full">
        <Select
          key={`status-${status || "all"}`}
          value={status || undefined}
          onValueChange={(val) => setStatus(val === "all" ? undefined : val)}
        >
          <SelectTrigger
            size="sm"
            className="lg:w-[200px] w-full"
          >
            <SelectValue placeholder="Seleccionar estado" />
          </SelectTrigger>
          <SelectContent className="lg:w-[200px] w-full">
            {Object.values(CaseStatus).map((statusProp) => (
              <SelectItem key={statusProp} value={statusProp}>
                {CaseStatusLabel[statusProp]}
              </SelectItem>
            ))}
            <SelectItem value="all">Todas</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="grid gap-2 lg:w-[200px] w-full">
        <Select
          key={`urgency-${urgency || "all"}`}
          value={urgency || undefined}
          onValueChange={(val) => setUrgency(val === "all" ? undefined : val)}
        >
          <SelectTrigger
            size="sm"
            className="lg:w-[200px] w-full"
          >
            <SelectValue placeholder="Seleccionar urgencia" />
          </SelectTrigger>
          <SelectContent className="lg:w-[200px] w-full">
            {Object.values(CaseUrgency).map((urgencyProp) => (
              <SelectItem key={urgencyProp} value={urgencyProp}>
                {CaseUrgencyLabel[urgencyProp]}
              </SelectItem>
            ))}
            <SelectItem value="all">Todas</SelectItem>
          </SelectContent>
        </Select>
      </div>
    </div>
  );
};
