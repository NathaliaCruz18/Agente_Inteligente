import prisma from '../../../../../../config/prisma_client';

interface RawSearchRow {
  conversation_id: string;
  title: string | null;
  updated_at: Date;
  message_id: string;
  content: string;
  role: string;
  message_created_at: Date;
  rank: number;
}

/**
 * Full-text search over assistant_messages using PostgreSQL
 * `to_tsvector` / `plainto_tsquery` with `ts_rank` for relevance scoring.
 * Falls back to ILIKE for partial-word / substring matches.
 *
 * For optimal performance on large datasets, add a GIN index:
 *   CREATE INDEX idx_assistant_messages_content_fts
 *     ON assistant_messages USING GIN (to_tsvector('simple', content));
 */
export async function searchConversationsByContent(
  workspaceId: string,
  query: string,
): Promise<RawSearchRow[]> {
  const likeTerm = `%${query}%`;

  return prisma.$queryRaw<RawSearchRow[]>`
    SELECT
      c.id            AS conversation_id,
      c.title,
      c.updated_at,
      m.id            AS message_id,
      m.content,
      m.role::text    AS role,
      m.created_at    AS message_created_at,
      ts_rank(
        to_tsvector('simple', m.content),
        plainto_tsquery('simple', ${query})
      ) AS rank
    FROM assistant_messages m
    INNER JOIN assistant_conversations c
      ON c.id = m.conversation_id
    WHERE c.workspace_id = ${workspaceId}::uuid
      AND (
        to_tsvector('simple', m.content) @@ plainto_tsquery('simple', ${query})
        OR m.content ILIKE ${likeTerm}
      )
    ORDER BY rank DESC, m.created_at DESC
    LIMIT 100
  `;
}

export function findTimezoneByUserId(userId: string) {
  return prisma.preferences.findUnique({
    where: { user_id: userId },
    select: { timezone: true },
  });
}
