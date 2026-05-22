import * as React from "react";
import {
  Button,
  Dropdown,
  Option,
  Text,
  Textarea,
  tokens,
  makeStyles,
  shorthands,
} from "@fluentui/react-components";
import { SendRegular, PlugConnected24Regular, PlugDisconnected24Regular } from "@fluentui/react-icons";

import { readWordRuntimeConfig } from "../../../config/runtimeConfig";
import { captureWordDocumentContext } from "../../../office/wordContext";
import { indexDocumentParagraphs } from "../../../office/documentMap";
import { ensureAssistantConversationId } from "../../../services/assistantConversations";
import { getWorkspaceCases, type WordAgentCaseSummary } from "../../../services/cases";
import { postAssistantMessageStream } from "../../../services/postAssistantMessageStream";
import { connectLawyerServiceSocket, joinUserChannel } from "../../../sockets/lawyerSocket";
import type { ParsedSseEvent } from "../../../streaming/sseParse";
import { buildLocalPatchPlan } from "../../../patches/localPatchPlan";
import { applyAllAcceptedPatches } from "../../../patches/applyLegalPatch";
import type {
  AgentTimelineStep,
  ChatFeedItem,
  ExecutionSummary,
  LegalPatchCard,
} from "../../../types/legalPatch";
import { PatchCard } from "./PatchCard";
import { TimelineStepRow } from "./TimelineStepRow";
import { ExecutionSummaryCard } from "./ExecutionSummaryCard";

const useStyles = makeStyles({
  root: {
    display: "flex",
    flexDirection: "column",
    height: "100%",
    minHeight: 0,
    backgroundColor: tokens.colorNeutralBackground1,
  },
  feed: {
    flex: 1,
    minHeight: 0,
    overflowY: "auto",
    ...shorthands.padding(tokens.spacingVerticalM, tokens.spacingHorizontalM),
    display: "flex",
    flexDirection: "column",
    gap: tokens.spacingVerticalM,
  },
  userBubble: {
    alignSelf: "flex-end",
    maxWidth: "88%",
    backgroundColor: tokens.colorNeutralForeground1,
    color: tokens.colorNeutralBackground1,
    borderRadius: tokens.borderRadiusLarge,
    ...shorthands.padding(tokens.spacingVerticalS, tokens.spacingHorizontalM),
    whiteSpace: "pre-wrap",
  },
  assistantText: {
    whiteSpace: "pre-wrap",
    fontSize: tokens.fontSizeBase300,
    lineHeight: 1.5,
  },
  applyBar: {
    display: "flex",
    gap: tokens.spacingHorizontalS,
    alignItems: "center",
    ...shorthands.padding(tokens.spacingVerticalS, tokens.spacingHorizontalM),
    borderTop: `1px solid ${tokens.colorNeutralStroke2}`,
    backgroundColor: tokens.colorNeutralBackground2,
  },
  composer: {
    ...shorthands.padding(tokens.spacingVerticalM, tokens.spacingHorizontalM),
    borderTop: `1px solid ${tokens.colorNeutralStroke2}`,
    display: "flex",
    flexDirection: "column",
    gap: tokens.spacingVerticalS,
  },
  topMeta: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    ...shorthands.padding(tokens.spacingVerticalS, tokens.spacingHorizontalM),
    borderBottom: `1px solid ${tokens.colorNeutralStroke2}`,
  },
});

function newId(): string {
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function parseAgentEvent(ev: ParsedSseEvent): Partial<{
  step: AgentTimelineStep;
  patch: LegalPatchCard;
  summary: ExecutionSummary;
}> {
  if (!ev) return {};
  try {
    if (ev.event === "agent_timeline_step") {
      return { step: JSON.parse(ev.data) as AgentTimelineStep };
    }
    if (ev.event === "agent_patch_item") {
      return { patch: JSON.parse(ev.data) as LegalPatchCard };
    }
    if (ev.event === "agent_execution_summary") {
      return { summary: JSON.parse(ev.data) as ExecutionSummary };
    }
    if (ev.event === "agent_patch_plan") {
      const plan = JSON.parse(ev.data) as { cards?: LegalPatchCard[]; summary?: ExecutionSummary };
      return { summary: plan.summary };
    }
  } catch {
    return {};
  }
  return {};
}

export const AgenticChat: React.FC = () => {
  const styles = useStyles();
  const cfg = readWordRuntimeConfig();
  const [draft, setDraft] = React.useState("");
  const [feed, setFeed] = React.useState<ChatFeedItem[]>([]);
  const [streaming, setStreaming] = React.useState("");
  const [patches, setPatches] = React.useState<LegalPatchCard[]>([]);
  const [statusLine, setStatusLine] = React.useState("Listo.");
  const [busy, setBusy] = React.useState(false);
  const [socketConnected, setSocketConnected] = React.useState(false);
  const [cases, setCases] = React.useState<WordAgentCaseSummary[]>([]);
  const [selectedCaseId, setSelectedCaseId] = React.useState<string | undefined>();
  const [conversationId, setConversationId] = React.useState(cfg.conversationId);
  const abortRef = React.useRef<AbortController | null>(null);

  const configOk =
    Boolean(cfg.apiBaseUrl) &&
    Boolean(cfg.workspaceId) &&
    Boolean(cfg.conversationId) &&
    Boolean(cfg.accessToken);

  const pendingPatches = patches.filter((p) => p.status === "pending");

  const upsertTimeline = (step: AgentTimelineStep) => {
    setFeed((prev) => {
      const idx = prev.findIndex((i) => i.type === "timeline" && i.step.id === step.id);
      if (idx >= 0) {
        const copy = [...prev];
        copy[idx] = { type: "timeline", id: step.id, step };
        return copy;
      }
      return [...prev, { type: "timeline", id: step.id, step }];
    });
  };

  const appendPatch = (card: LegalPatchCard) => {
    setPatches((prev) => {
      if (prev.some((p) => p.id === card.id)) return prev;
      return [...prev, { ...card, status: card.status ?? "pending" }];
    });
    setFeed((prev) => [...prev, { type: "patch", id: card.id, card }]);
  };

  React.useEffect(() => {
    if (!configOk) return;
    void getWorkspaceCases({
      apiBaseUrl: cfg.apiBaseUrl,
      workspaceId: cfg.workspaceId,
      accessToken: cfg.accessToken,
    }).then((page) => setCases(page.cases));
  }, [configOk, cfg.apiBaseUrl, cfg.workspaceId, cfg.accessToken]);

  React.useEffect(() => {
    if (!cfg.apiBaseUrl) return undefined;
    const handle = connectLawyerServiceSocket(cfg.apiBaseUrl);
    const { socket } = handle;
    socket.on("connect", () => {
      setSocketConnected(true);
      if (cfg.userId) joinUserChannel(socket, cfg.userId);
    });
    socket.on("disconnect", () => setSocketConnected(false));
    return () => handle.dispose();
  }, [cfg.apiBaseUrl, cfg.userId]);

  const handleSse = (ev: ParsedSseEvent) => {
    const parsed = parseAgentEvent(ev);
    if (parsed.step) upsertTimeline(parsed.step);
    if (parsed.patch) appendPatch(parsed.patch);
    if (parsed.summary) {
      setFeed((prev) => [...prev, { type: "summary", id: newId(), summary: parsed.summary! }]);
    }
    if (ev?.event === "status") setStatusLine(ev.data);
    if (ev?.event === "search_legal_documents") {
      upsertTimeline({
        id: "retrieve",
        label: "Referencias legales recuperadas",
        status: "done",
      });
    }
  };

  const send = async () => {
    const text = draft.trim();
    if (!text || !configOk || busy) return;

    setBusy(true);
    setDraft("");
    setStreaming("");
    setPatches([]);
    setFeed([{ type: "user", id: newId(), text }]);

    const anchors = await indexDocumentParagraphs();
    const ctx = await captureWordDocumentContext(text);
    const ctxJson = JSON.stringify({ ...ctx, paragraphAnchors: anchors });

    abortRef.current?.abort();
    abortRef.current = new AbortController();

    try {
      const resolvedConversationId = await ensureAssistantConversationId({
        apiBaseUrl: cfg.apiBaseUrl,
        workspaceId: cfg.workspaceId,
        accessToken: cfg.accessToken,
        conversationId,
      });
      setConversationId(resolvedConversationId);

      upsertTimeline({ id: "analyze", label: "Analizando documento jurídico", status: "running" });

      let assembled = "";
      let serverPatchCount = 0;
      await postAssistantMessageStream({
        apiBaseUrl: cfg.apiBaseUrl,
        workspaceId: cfg.workspaceId,
        accessToken: cfg.accessToken,
        conversationId: resolvedConversationId,
        caseId: selectedCaseId,
        userMessage: text,
        wordContextJson: ctxJson,
        signal: abortRef.current.signal,
        callbacks: {
          onEvent: (ev) => {
            if (ev.event === "message") {
              assembled += ev.data;
              setStreaming(assembled);
              return;
            }
            if (ev.event === "agent_patch_item") serverPatchCount += 1;
            handleSse(ev);
          },
        },
      });

      upsertTimeline({ id: "analyze", label: "Analizando documento jurídico", status: "done" });

      if (assembled.trim()) {
        setFeed((prev) => [...prev, { type: "assistant", id: newId(), text: assembled }]);
      }
      setStreaming("");

      if (serverPatchCount === 0) {
        upsertTimeline({ id: "patches", label: "Generando modificaciones", status: "running" });
        const local = buildLocalPatchPlan(text, anchors, ctx.plainText);
        for (const card of local.cards) appendPatch(card);
        if (local.summary) {
          setFeed((prev) => [...prev, { type: "summary", id: newId(), summary: local.summary! }]);
        }
        upsertTimeline({ id: "patches", label: "Generando modificaciones", status: "done" });
        upsertTimeline({
          id: "approval",
          label: "Esperando aprobación",
          status: local.cards.length ? "waiting" : "done",
        });
      }

      setStatusLine("Completado — revise y apruebe los parches.");
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      setStatusLine(`Error: ${msg}`);
      setFeed((prev) => [...prev, { type: "assistant", id: newId(), text: `Error: ${msg}` }]);
    } finally {
      setBusy(false);
    }
  };

  const setPatchStatus = (id: string, status: "accepted" | "rejected") => {
    setPatches((prev) => prev.map((p) => (p.id === id ? { ...p, status } : p)));
    setFeed((prev) =>
      prev.map((item) =>
        item.type === "patch" && item.card.id === id
          ? { ...item, card: { ...item.card, status } }
          : item,
      ),
    );
  };

  const applyAll = async () => {
    const accepted = patches.map((p) =>
      p.status === "pending" ? { ...p, status: "accepted" as const } : p,
    );
    setPatches(accepted);
    const count = await applyAllAcceptedPatches(accepted);
    setStatusLine(`Aplicadas ${count} ediciones en Word.`);
    upsertTimeline({ id: "approval", label: "Cambios aplicados en Word", status: "done" });
  };

  if (!configOk) {
    return (
      <Text block style={{ padding: 16 }}>
        Configure ARXATEC_* en `.env` y reinicie el dev-server.
      </Text>
    );
  }

  return (
    <div className={styles.root}>
      <div className={styles.topMeta}>
        <Text weight="semibold">Arxatec · Agente jurídico</Text>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          {socketConnected ? <PlugConnected24Regular /> : <PlugDisconnected24Regular />}
          <Text size={200}>{statusLine}</Text>
        </div>
      </div>

      <div className={styles.feed}>
        {feed.map((item) => {
          if (item.type === "user") {
            return (
              <div key={item.id} className={styles.userBubble}>
                {item.text}
              </div>
            );
          }
          if (item.type === "assistant") {
            return (
              <div key={item.id} className={styles.assistantText}>
                {item.text}
              </div>
            );
          }
          if (item.type === "timeline") {
            return <TimelineStepRow key={item.id} step={item.step} />;
          }
          if (item.type === "patch") {
            const card = patches.find((p) => p.id === item.card.id) ?? item.card;
            return (
              <PatchCard
                key={item.id}
                card={card}
                onAccept={(id) => setPatchStatus(id, "accepted")}
                onReject={(id) => setPatchStatus(id, "rejected")}
              />
            );
          }
          if (item.type === "summary") {
            return <ExecutionSummaryCard key={item.id} summary={item.summary} />;
          }
          return null;
        })}
        {streaming ? <div className={styles.assistantText}>{streaming}</div> : null}
      </div>

      {patches.length > 0 ? (
        <div className={styles.applyBar}>
          <Button appearance="primary" disabled={patches.length === 0 || busy} onClick={() => void applyAll()}>
            Aplicar ediciones ({patches.length})
          </Button>
          <Text size={200}>
            {pendingPatches.length} pendiente{pendingPatches.length === 1 ? "" : "s"}
          </Text>
        </div>
      ) : null}

      <div className={styles.composer}>
        <Dropdown
          placeholder="Caso (opcional)"
          value={selectedCaseId ?? ""}
          onOptionSelect={(_, d) => {
            const id = d.optionValue;
            setSelectedCaseId(id && id !== "__none__" ? id : undefined);
          }}
        >
          <Option value="__none__">Sin caso</Option>
          {cases.map((c) => (
            <Option key={c.id} value={c.id} text={`${c.reference_code} — ${c.title}`}>
              {c.reference_code} — {c.title}
            </Option>
          ))}
        </Dropdown>
        <div style={{ display: "flex", gap: 8 }}>
          <Textarea
            style={{ flex: 1 }}
            rows={2}
            value={draft}
            onChange={(_, d) => setDraft(d.value)}
            placeholder="Ej. adapta el contrato para la legislación chilena…"
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                void send();
              }
            }}
          />
          <Button appearance="primary" icon={<SendRegular />} disabled={busy} onClick={() => void send()}>
            Enviar
          </Button>
        </div>
      </div>
    </div>
  );
};
