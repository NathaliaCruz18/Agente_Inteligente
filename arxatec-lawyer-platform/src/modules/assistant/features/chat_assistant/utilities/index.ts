import type { AssistantMessage } from "@/types";
import { toast } from "sonner";

export const useSoonToast = () => () =>
  toast.info("Próximamente disponible", {
    description:
      "Actualmente estamos trabajando en esta funcionalidad, pronto estará disponible.",
  });

/**
 * Merges server messages with optimistic messages, handling deduplication and timestamp synchronization.
 *
 * @param serverMessages - The list of messages confirmed by the server.
 * @param optimisticMessages - The list of local optimistic messages.
 * @returns A unified and sorted list of messages.
 */
export const mergeMessages = (
  serverMessages: AssistantMessage[],
  optimisticMessages: AssistantMessage[]
): AssistantMessage[] => {
  const optimisticIdsToRemove = new Set<string>();
  const serverIdsToRemove = new Set<string>();
  const optimisticOverrides = new Map<string, Date>();

  optimisticMessages.forEach((optMsg) => {
    if (optMsg.sent_by === "lawyer") {
      let matchIndex = -1;
      // Search for match from the end to find the most recent one
      for (let i = serverMessages.length - 1; i >= 0; i--) {
        const serverMsg = serverMessages[i];
        if (
          serverMsg.sent_by === "lawyer" &&
          serverMsg.content === optMsg.content
        ) {
          matchIndex = i;
          break;
        }
      }

      if (matchIndex !== -1) {
        // If user message found in server, prefer server version
        optimisticIdsToRemove.add(optMsg.id);

        // Check if there is an associated assistant response
        const optIndex = optimisticMessages.findIndex(
          (m) => m.id === optMsg.id
        );
        const nextOptMsg = optimisticMessages[optIndex + 1];

        // If there is an associated optimistic assistant message
        if (nextOptMsg && nextOptMsg.sent_by === "assistant") {
          const serverMsg = serverMessages[matchIndex];

          // If server also has a following response, hide it (prefer optimistic for streaming)
          if (matchIndex + 1 < serverMessages.length) {
            const nextServerMsg = serverMessages[matchIndex + 1];
            if (nextServerMsg.sent_by === "assistant") {
              serverIdsToRemove.add(nextServerMsg.id);
            }
          }

          // Adjust optimistic assistant message timestamp to be after the user (server) message
          if (nextOptMsg.created_at <= serverMsg.created_at) {
            optimisticOverrides.set(
              nextOptMsg.id,
              new Date(serverMsg.created_at.getTime() + 1)
            );
          }
        }
      }
    }
  });

  const finalServerMessages = serverMessages.filter(
    (m) => !serverIdsToRemove.has(m.id)
  );
  const finalOptimisticMessages = optimisticMessages
    .filter((m) => !optimisticIdsToRemove.has(m.id))
    .map((m) => {
      if (optimisticOverrides.has(m.id)) {
        return { ...m, created_at: optimisticOverrides.get(m.id)! };
      }
      return m;
    });

  return [...finalServerMessages, ...finalOptimisticMessages].sort(
    (a, b) =>
      new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
  );
};
