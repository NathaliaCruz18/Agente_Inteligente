import { Avatar, AvatarFallback, AvatarImage } from "arxatec-ui";
import { getInitials } from "@/utilities";
import { Circle } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { RouteHelpers } from "@/routes/routes";
import { PLAN_CODES } from "@/modules/billing/features/view_plans/types";
import { ShinyText } from "@/components/ui";
import type { WorkspaceState } from "@/types";

const PLAN_LABELS: Record<string, string> = {
  [PLAN_CODES.BASIC]: "Gratuito",
  [PLAN_CODES.PROFESSIONAL]: "Profesional",
  [PLAN_CODES.ENTERPRISE]: "Empresa",
  [PLAN_CODES.CORPORATE]: "Corporativo",
};

function planDisplayLabel(planId: string | undefined): string {
  if (!planId || planId === PLAN_CODES.BASIC) {
    return PLAN_LABELS[PLAN_CODES.BASIC];
  }
  return PLAN_LABELS[planId] ?? planId;
}

interface WorkspaceDropdownHeaderProps {
  workspace: Pick<WorkspaceState, "name" | "avatar" | "planId"> | null;
  workspaceId: string | undefined;
  onOpenPlans: () => void;
}

export const WorkspaceDropdownHeader = ({
  workspace,
  workspaceId,
  onOpenPlans,
}: WorkspaceDropdownHeaderProps) => {
  const navigate = useNavigate();
  const planId = workspace?.planId;
  const isFreePlan = !planId || planId === PLAN_CODES.BASIC;

  const ctaButtonClassName =
    "group/button p-0 h-auto font-normal bg-transparent border-0 cursor-pointer hover:underline leading-none mb-[1px]";

  return (
    <div className="flex items-center justify-start gap-2 mb-2">
      <Avatar key={workspace?.name}>
        {workspace?.avatar && <AvatarImage src={workspace.avatar} />}
        <AvatarFallback>{getInitials(workspace?.name)}</AvatarFallback>
      </Avatar>
      <div>
        <p className="font-normal text-sm">{workspace?.name}</p>
        <span className="flex items-center gap-1.5 flex-wrap">
          <p className="text-secondary-foreground text-xs">Organización</p>
          <Circle
            className="size-1 shrink-0"
            fill="var(--secondary-foreground)"
          />
          <p className="text-secondary-foreground text-xs">
            {planDisplayLabel(planId)}
          </p>
          <Circle
            className="size-1 shrink-0"
            fill="var(--secondary-foreground)"
          />
          {isFreePlan ? (
            <button
              type="button"
              className={ctaButtonClassName}
              onClick={onOpenPlans}
            >
              <ShinyText>Mejorar</ShinyText>
            </button>
          ) : (
            <button
              type="button"
              className={ctaButtonClassName}
              onClick={() =>
                workspaceId &&
                navigate(RouteHelpers.viewSettingsSuscription(workspaceId))
              }
            >
              <ShinyText>Suscripción</ShinyText>
            </button>
          )}
        </span>
      </div>
    </div>
  );
};
