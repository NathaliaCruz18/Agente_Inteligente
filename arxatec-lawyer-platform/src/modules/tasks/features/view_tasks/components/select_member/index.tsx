import {
  Avatar,
  AvatarFallback,
  AvatarImage,
  Button,
  Label,
  Popover,
  PopoverTrigger,
} from "arxatec-ui";
import { getMembers } from "@/modules/settings/features/members/service";
import type { Member } from "@/modules/settings/features/members/types";
import { useTasksParams } from "@/modules/tasks/hooks";
import { useQuery } from "@tanstack/react-query";
import { cn } from "@/utilities";
import { ChevronsUpDown } from "lucide-react";
import { useMemo, useState } from "react";
import { MemberSearchCommand } from "./components";
import { getFullName, getInitials } from "./utils";

export type SelectMemberIdKind = "member" | "user";

export interface SelectMemberProps {
  value?: string | null;
  defaultValue?: string | null;
  onChange: (id: string) => void;
  valueType?: SelectMemberIdKind;
  placeholder?: string;
  disabled?: boolean;
  label?: string;
  className?: string;
  optional?: boolean;
}

export const SelectMember: React.FC<SelectMemberProps> = ({
  value,
  defaultValue,
  onChange,
  valueType = "member",
  placeholder = "Selecciona un miembro",
  disabled = false,
  label,
  className,
  optional = false,
}) => {
  const { workspaceId } = useTasksParams();
  const [open, setOpen] = useState(false);

  const effectiveValue = value !== undefined ? value : defaultValue ?? null;

  const {
    data: members = [],
    isLoading,
    isError,
  } = useQuery({
    queryKey: ["workspace-members", workspaceId],
    queryFn: () => getMembers(workspaceId!),
    enabled: !!workspaceId && (open || !!effectiveValue),
  });

  const selectedMember = useMemo(
    () =>
      members.find((m) =>
        valueType === "user"
          ? m.user_id === effectiveValue
          : m.id === effectiveValue
      ),
    [members, effectiveValue, valueType]
  );

  const handleSelect = (member: Member) => {
    onChange(valueType === "user" ? member.user_id : member.id);
    setOpen(false);
  };

  const displayName = selectedMember ? getFullName(selectedMember) : null;

  return (
    <div className={cn("w-full flex flex-col", className)}>
      {label && (
        <Label className="mb-2 flex items-center gap-2">
          {label}
          {optional && (
            <span className="text-xs text-muted-foreground">(Opcional)</span>
          )}
        </Label>
      )}
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            role="combobox"
            aria-expanded={open}
            size="sm"
            disabled={disabled || isLoading || isError}
            className={cn(
              "w-full justify-between font-normal h-8 bg-card",
              displayName ? "text-foreground" : "text-muted-foreground"
            )}
          >
            {selectedMember ? (
              <span className="flex items-center gap-2 truncate min-w-0">
                <Avatar className="size-6 shrink-0">
                  {selectedMember.user?.profile_image ? (
                    <AvatarImage
                      src={selectedMember.user.profile_image}
                      alt={displayName ?? ""}
                    />
                  ) : null}
                  <AvatarFallback className="text-xs">
                    {getInitials(selectedMember)}
                  </AvatarFallback>
                </Avatar>
                <span className="truncate">{displayName}</span>
              </span>
            ) : (
              <span className="truncate">{placeholder}</span>
            )}
            <ChevronsUpDown className="ml-2 size-4 shrink-0 opacity-50" />
          </Button>
        </PopoverTrigger>
        <MemberSearchCommand members={members} onSelect={handleSelect} />
      </Popover>
    </div>
  );
};
