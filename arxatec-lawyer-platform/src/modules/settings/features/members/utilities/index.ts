import { INVITATION_STATUS } from "@/types";

export const getInvitationStatusVariant = (
  status: string
): "default" | "secondary" | "outline" => {
  switch (status) {
    case INVITATION_STATUS.PENDING:
      return "default";
    case INVITATION_STATUS.ACCEPTED:
      return "secondary";
    case INVITATION_STATUS.EXPIRED:
    case INVITATION_STATUS.REJECTED:
      return "outline";
    default:
      return "secondary";
  }
};
