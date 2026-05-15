import { Button } from "arxatec-ui";
import { UserPlus } from "lucide-react";
import { useState } from "react";
import { CreateEntitySheet } from "../create_entity_sheet";

export const Header = () => {
  const [openCreateEntitySheet, setOpenCreateEntitySheet] = useState(false);
  return (
    <div className="flex items-center justify-between gap-2 mb-2 flex-wrap w-full md:w-auto">
      <div>
        <h2 className="text-base font-normal text-primary">Entidades</h2>
      </div>
      <Button
        size="sm"
        className="w-full md:w-auto"
        onClick={() => setOpenCreateEntitySheet(true)}
      >
        <UserPlus />
        Agregar entidad
      </Button>
      <CreateEntitySheet
        open={openCreateEntitySheet}
        onClose={() => setOpenCreateEntitySheet(false)}
      />
    </div>
  );
};
