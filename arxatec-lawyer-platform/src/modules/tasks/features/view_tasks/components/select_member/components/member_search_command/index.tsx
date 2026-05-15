import {
  Avatar,
  AvatarFallback,
  AvatarImage,
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  PopoverContent,
} from "arxatec-ui";
import type { Member } from "@/modules/settings/features/members/types";
import { SearchXIcon } from "lucide-react";
import { getFullName, getInitials } from "../../utils";

export interface MemberSearchCommandProps {
  members: Member[];
  onSelect: (member: Member) => void;
}

export const MemberSearchCommand: React.FC<MemberSearchCommandProps> = ({
  members,
  onSelect,
}) => (
  <PopoverContent className="overflow-hidden p-0" align="end">
    <Command className="min-w-0 w-full overflow-hidden">
      <CommandInput placeholder="Buscar miembro..." className="h-9" />
      <CommandList className="h-full">
        <CommandEmpty className="h-[300px] p-2">
          <div className="h-full flex flex-col items-center justify-center gap-2 bg-accent rounded-md">
            <div className="flex flex-col items-center gap-2">
              <SearchXIcon className="size-7" />
              <p className="text-sm text-center">
                No se encontraron
                <br /> miembros.
              </p>
            </div>
          </div>
        </CommandEmpty>
        <CommandGroup className="w-full min-w-0 max-w-full overflow-hidden">
          {members.map((member) => {
            const fullName = getFullName(member);
            return (
              <CommandItem
                className="w-full min-w-0 max-w-full overflow-hidden"
                key={member.id}
                value={`${member.id} ${member.user_id} ${fullName}`}
                onSelect={() => onSelect(member)}
              >
                <Avatar className="size-4 shrink-0 flex-none">
                  {member.user?.profile_image ? (
                    <AvatarImage
                      src={member.user.profile_image}
                      alt={fullName}
                    />
                  ) : null}
                  <AvatarFallback className="text-xs">
                    {getInitials(member)}
                  </AvatarFallback>
                </Avatar>
                <span className="min-w-0 flex-1 overflow-hidden text-ellipsis whitespace-nowrap text-sm block">
                  {fullName.slice(0, 20)}...
                </span>
              </CommandItem>
            );
          })}
        </CommandGroup>
      </CommandList>
    </Command>
  </PopoverContent>
);
