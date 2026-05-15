import { CreditCard, ListCheck, Settings, Users } from "lucide-react";
import { DropdownMenuItem } from "arxatec-ui";
import { useNavigate } from "react-router-dom";
import { RouteHelpers } from "@/routes/routes";
import { ViewPlansSheet } from "@/modules/billing/features/view_plans/components";
import { PLAN_CODES } from "@/modules/billing/features/view_plans/types";

interface WorkspaceMenuItemsProps {
  workspaceId: string | undefined;
  currentPlanCode?: string;
  openViewPlansSheet: boolean;
  setOpenViewPlansSheet: (open: boolean) => void;
}

export const WorkspaceMenuItems = ({
  workspaceId,
  currentPlanCode,
  openViewPlansSheet,
  setOpenViewPlansSheet,
}: WorkspaceMenuItemsProps) => {
  const navigate = useNavigate();

  const isFreePlan = !currentPlanCode || currentPlanCode === PLAN_CODES.BASIC;

  return (
    <>
      <DropdownMenuItem
        onClick={() =>
          navigate(RouteHelpers.viewSettingsWorkspace(workspaceId!))
        }
      >
        <Settings />
        <span>Configuración</span>
      </DropdownMenuItem>

      <DropdownMenuItem
        onClick={() => navigate(RouteHelpers.viewSettingsMembers(workspaceId!))}
      >
        <Users />
        <span>Miembros</span>
      </DropdownMenuItem>

      {isFreePlan ? (
        <DropdownMenuItem
          onSelect={(event) => {
            event.preventDefault();
            setOpenViewPlansSheet(true);
          }}
        >
          <ListCheck />
          <span>Ver planes y beneficios</span>
        </DropdownMenuItem>
      ) : (
        <DropdownMenuItem
          onClick={() =>
            navigate(RouteHelpers.viewSettingsSuscription(workspaceId!))
          }
        >
          <CreditCard />
          <span>Ver mis suscripciones</span>
        </DropdownMenuItem>
      )}

      {isFreePlan ? (
        <ViewPlansSheet
          open={openViewPlansSheet}
          setOpen={setOpenViewPlansSheet}
        />
      ) : null}
    </>
  );
};
