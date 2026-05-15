import { Input } from "arxatec-ui";
import { Search } from "lucide-react";

interface Props {
  search: string;
  setSearch: (search: string) => void;
}

export const Filters: React.FC<Props> = ({ search, setSearch }) => {
  return (
    <div className="flex items-center justify-between gap-2 mb-4 flex-wrap lg:flex-nowrap">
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
    </div>
  );
};
