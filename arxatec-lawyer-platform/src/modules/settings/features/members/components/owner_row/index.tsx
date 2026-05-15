import {
  Avatar,
  AvatarFallback,
  AvatarImage,
  TableCell,
  TableRow,
} from "arxatec-ui";
import { formatDate } from "date-fns";
import { es } from "date-fns/locale";
import { WorkspaceRolesLabel } from "@/types";
import { getInitials } from "@/utilities";
import type { Member } from "../../types";
import { Minus } from "lucide-react";

interface OwnerRowProps {
  member: Member;
}

export const OwnerRow = ({ member }: OwnerRowProps) => {
  return (
    <TableRow>
      <TableCell>
        <div className="flex items-center gap-2">
          <Avatar className="size-7">
            {member.user.profile_image && (
              <AvatarImage src={member.user.profile_image} />
            )}
            <AvatarFallback className="uppercase text-primary">
              {getInitials(
                `${member.user.first_name} ${member.user.last_name}`
              )}
            </AvatarFallback>
          </Avatar>
          <span>
            {member.user.first_name} {member.user.last_name}
          </span>
        </div>
      </TableCell>
      <TableCell className="!w-[250px] min-w-[250px]">
        <p className="text-sm text-muted-foreground">{member.user.email}</p>
      </TableCell>
      <TableCell className="w-[100px] min-w-[100px]">
        <p className="text-sm text-muted-foreground">
          {WorkspaceRolesLabel[member.role]}
        </p>
      </TableCell>
      <TableCell className="w-[200px] min-w-[200px]">
        <p className="text-sm text-muted-foreground">
          {formatDate(member.created_at, "dd MMM yyyy", {
            locale: es,
          })}
        </p>
      </TableCell>
      <TableCell className="flex items-center justify-center w-[50px] h-full aspect-square">
        <Minus className="size-4" />
      </TableCell>
    </TableRow>
  );
};
