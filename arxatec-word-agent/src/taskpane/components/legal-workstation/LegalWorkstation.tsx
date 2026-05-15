import * as React from "react";
import {
  Button,
  Tab,
  TabList,
  Text,
  Textarea,
  tokens,
  makeStyles,
  shorthands,
} from "@fluentui/react-components";
import {
  SendRegular,
  PlugConnected24Regular,
  PlugDisconnected24Regular,
} from "@fluentui/react-icons";

import { readWordRuntimeConfig } from "../../../config/runtimeConfig";
import { captureWordDocumentContext } from "../../../office/wordContext";
import { postAssistantMessageStream } from "../../../services/postAssistantMessageStream";
import { connectLawyerServiceSocket, joinUserChannel } from "../../../sockets/lawyerSocket";
import type { ParsedSseEvent } from "../../../streaming/sseParse";

const useStyles = makeStyles({
  root: {
    display: "flex",
    flexDirection: "column",
    height: "100vh",
    maxHeight: "100vh",
    backgroundColor: tokens.colorNeutralBackground1,
    color: tokens.colorNeutralForeground1,
    ...shorthands.overflow("hidden"),
  },
  topBar: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    padding: `${tokens.spacingVerticalM} ${tokens.spacingHorizontalM}`,
    borderBottom: `1px solid ${tokens.colorNeutralStroke2}`,
    gap: tokens.spacingHorizontalM,
  },
  body: {
    display: "flex",
    flex: "1 1 auto",
    minHeight: 0,
  },
  chatColumn: {
    flex: "1 1 58%",
    display: "flex",
    flexDirection: "column",
    minWidth: 0,
    borderRight: `1px solid ${tokens.colorNeutralStroke2}`,
  },
  messages: {
    flex: "1 1 auto",
    minHeight: 0,
    ...shorthands.padding(tokens.spacingVerticalM, tokens.spacingHorizontalM),
    ...shorthands.overflow("auto"),
    display: "flex",
    flexDirection: "column",
    gap: tokens.spacingVerticalS,
  },
  bubbleUser: {
    alignSelf: "flex-end",
    maxWidth: "92%",
    ...shorthands.padding(tokens.spacingVerticalS, tokens.spacingHorizontalM),
    borderRadius: tokens.borderRadiusMedium,
    backgroundColor: tokens.colorBrandBackground2,
    whiteSpace: "pre-wrap",
    wordBreak: "break-word",
  },
  bubbleAssistant: {
    alignSelf: "flex-start",
    maxWidth: "96%",
    ...shorthands.padding(tokens.spacingVerticalS, tokens.spacingHorizontalM),
    borderRadius: tokens.borderRadiusMedium,
    backgroundColor: tokens.colorNeutralBackground3,
    whiteSpace: "pre-wrap",
    wordBreak: "break-word",
    fontFamily: tokens.fontFamilyMonospace,
    fontSize: tokens.fontSizeBase200,
  },
  composer: {
    display: "flex",
    gap: tokens.spacingHorizontalS,
    ...shorthands.padding(tokens.spacingVerticalM, tokens.spacingHorizontalM),
    borderTop: `1px solid ${tokens.colorNeutralStroke2}`,
    alignItems: "flex-end",
  },
  rail: {
    flex: "0 0 42%",
    maxWidth: "420px",
    display: "flex",
    flexDirection: "column",
    minWidth: "260px",
  },
  railTabs: {
    borderBottom: `1px solid ${tokens.colorNeutralStroke2}`,
  },
  railBody: {
    flex: "1 1 auto",
    minHeight: 0,
    ...shorthands.padding(tokens.spacingVerticalM, tokens.spacingHorizontalM),
    ...shorthands.overflow("auto"),
    fontSize: tokens.fontSizeBase200,
  },
  timelineItem: {
    ...shorthands.margin("0", "0", tokens.spacingVerticalS, "0"),
    ...shorthands.padding(tokens.spacingVerticalXS, tokens.spacingHorizontalS),
    borderLeft: `3px solid ${tokens.colorBrandStroke1}`,
    backgroundColor: tokens.colorNeutralBackground2,
  },
  sourceItem: {
    ...shorthands.margin("0", "0", tokens.spacingVerticalS, "0"),
    ...shorthands.padding(tokens.spacingVerticalXS, tokens.spacingHorizontalS),
    backgroundColor: tokens.colorNeutralBackground2,
    borderRadius: tokens.borderRadiusSmall,
  },
});

type ChatMessage = { id: string; role: "user" | "assistant"; text: string };

function newId(): string {
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

export const LegalWorkstation: React.FC = () => {
  const styles = useStyles();
  const cfg = readWordRuntimeConfig();
  const [tab, setTab] = React.useState<"timeline" | "sources" | "patches" | "approvals">("timeline");
  const [draft, setDraft] = React.useState("");
  const [messages, setMessages] = React.useState<ChatMessage[]>([]);
  const [streaming, setStreaming] = React.useState("");
  const [timeline, setTimeline] = React.useState<string[]>([]);
  const [sourcesRaw, setSourcesRaw] = React.useState<string>("");
  const [statusLine, setStatusLine] = React.useState("Listo.");
  const [busy, setBusy] = React.useState(false);
  const [socketConnected, setSocketConnected] = React.useState(false);
  const abortRef = React.useRef<AbortController | null>(null);
  const socketRef = React.useRef<ReturnType<typeof connectLawyerServiceSocket> | null>(null);

  const configOk =
    Boolean(cfg.apiBaseUrl) &&
    Boolean(cfg.workspaceId) &&
    Boolean(cfg.conversationId) &&
    Boolean(cfg.accessToken);

  React.useEffect(() => {
    if (!cfg.apiBaseUrl) return undefined;
    const handle = connectLawyerServiceSocket(cfg.apiBaseUrl);
    socketRef.current = handle;
    const { socket } = handle;
    socket.on("connect", () => {
      setSocketConnected(true);
      if (cfg.userId) {
        joinUserChannel(socket, cfg.userId);
      }
    });
    socket.on("disconnect", () => setSocketConnected(false));
    return () => {
      handle.dispose();
      socketRef.current = null;
    };
  }, [cfg.apiBaseUrl, cfg.userId]);

  const appendTimeline = React.useCallback((line: string) => {
    setTimeline((prev) => [...prev.slice(-80), `[${new Date().toLocaleTimeString()}] ${line}`]);
  }, []);

  const handleSse = React.useCallback(
    (ev: ParsedSseEvent) => {
      if (!ev) return;
      if (ev.event === "status") {
        setStatusLine(ev.data);
        appendTimeline(`Estado: ${ev.data}`);
        return;
      }
      if (ev.event === "search_legal_documents") {
        setSourcesRaw(ev.data);
        appendTimeline("Recuperación: documentos legales (search_legal_documents)");
        return;
      }
      if (ev.event === "usage") {
        appendTimeline(`Uso tokens: ${ev.data}`);
        return;
      }
      if (ev.event === "done") {
        appendTimeline("Stream finalizado (done).");
      }
    },
    [appendTimeline],
  );

  const send = async (): Promise<void> => {
    const text = draft.trim();
    if (!text || !configOk || busy) return;

    setBusy(true);
    setDraft("");
    setStreaming("");
    setStatusLine("Capturando contexto Word…");
    const userMsg: ChatMessage = { id: newId(), role: "user", text };
    setMessages((m) => [...m, userMsg]);

    const ctx = await captureWordDocumentContext(text);
    const ctxJson = JSON.stringify(ctx);

    abortRef.current?.abort();
    abortRef.current = new AbortController();

    try {
      appendTimeline("Enviando a assistant/messages (SSE)…");
      let assembled = "";
      await postAssistantMessageStream({
        apiBaseUrl: cfg.apiBaseUrl,
        workspaceId: cfg.workspaceId,
        accessToken: cfg.accessToken,
        conversationId: cfg.conversationId,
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
            handleSse(ev);
          },
        },
      });
      setMessages((m) => [...m, { id: newId(), role: "assistant", text: assembled }]);
      setStreaming("");
      setStatusLine("Completado.");
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      setStatusLine(`Error: ${msg}`);
      appendTimeline(`ERROR: ${msg}`);
      setMessages((m) => [...m, { id: newId(), role: "assistant", text: `__Error__\n${msg}` }]);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className={styles.root}>
      <div className={styles.topBar}>
        <Text weight="semibold">Arxatec · Legal OS (Word)</Text>
        <div style={{ display: "flex", alignItems: "center", gap: tokens.spacingHorizontalS }}>
          {socketConnected ? (
            <PlugConnected24Regular title="Socket conectado" />
          ) : (
            <PlugDisconnected24Regular title="Socket desconectado" />
          )}
          <Text size={200}>{statusLine}</Text>
        </div>
      </div>

      {!configOk ? (
        <div className={styles.railBody}>
          <Text weight="semibold">Configuración requerida</Text>
          <Text block style={{ marginTop: tokens.spacingVerticalM }}>
            Defina variables de entorno antes del build de webpack (ver `webpack.config.js` →
            `EnvironmentPlugin`): ARXATEC_LAWYER_API_BASE_URL, ARXATEC_WORKSPACE_ID,
            ARXATEC_CONVERSATION_ID, ARXATEC_ACCESS_TOKEN; opcional ARXATEC_USER_ID para
            `join_user_channel`.
          </Text>
        </div>
      ) : (
        <div className={styles.body}>
          <div className={styles.chatColumn}>
            <div className={styles.messages}>
              {messages.map((m) => (
                <div
                  key={m.id}
                  className={m.role === "user" ? styles.bubbleUser : styles.bubbleAssistant}
                >
                  {m.text}
                </div>
              ))}
              {streaming ? <div className={styles.bubbleAssistant}>{streaming}</div> : null}
            </div>
            <div className={styles.composer}>
              <Textarea
                style={{ flex: 1 }}
                resize="vertical"
                rows={3}
                value={draft}
                onChange={(_, d) => setDraft(d.value)}
                placeholder="Instrucción jurídica (ej. revisa riesgos laborales de este contrato)…"
              />
              <Button
                appearance="primary"
                icon={<SendRegular />}
                disabled={busy}
                onClick={() => {
                  void send();
                }}
              >
                Enviar
              </Button>
            </div>
          </div>

          <div className={styles.rail}>
            <div className={styles.railTabs}>
              <TabList selectedValue={tab} onTabSelect={(_, d) => setTab(d.value as typeof tab)}>
                <Tab value="timeline">Timeline</Tab>
                <Tab value="sources">Fuentes</Tab>
                <Tab value="patches">Parches</Tab>
                <Tab value="approvals">Aprobación</Tab>
              </TabList>
            </div>
            <div className={styles.railBody}>
              {tab === "timeline" ? (
                <>
                  {timeline.length === 0 ? (
                    <Text size={200}>Los eventos SSE y estados aparecerán aquí.</Text>
                  ) : (
                    timeline.map((line, i) => (
                      <div key={i} className={styles.timelineItem}>
                        <Text size={200}>{line}</Text>
                      </div>
                    ))
                  )}
                </>
              ) : null}
              {tab === "sources" ? (
                <>
                  <Text weight="semibold">search_legal_documents (JSON)</Text>
                  {sourcesRaw ? (
                    <div className={styles.sourceItem}>
                      <pre style={{ margin: 0, whiteSpace: "pre-wrap" }}>{sourcesRaw}</pre>
                    </div>
                  ) : (
                    <Text size={200} style={{ marginTop: tokens.spacingVerticalS }}>
                      Aún no hay referencias recuperadas en esta sesión.
                    </Text>
                  )}
                </>
              ) : null}
              {tab === "patches" ? (
                <Text size={200}>
                  El plan de parches estructurado (`LegalPatchBundle`) se mostrará aquí cuando el
                  runtime lo emita (Fase 3+). Hoy el backend devuelve texto vía SSE `message`.
                </Text>
              ) : null}
              {tab === "approvals" ? (
                <div style={{ display: "flex", flexDirection: "column", gap: tokens.spacingVerticalS }}>
                  <Text size={200}>Aprobación humana de cambios (stub UI).</Text>
                  <Button disabled>Aprobar propuesta</Button>
                  <Button appearance="secondary" disabled>
                    Rechazar
                  </Button>
                  <Button appearance="outline" disabled>
                    Aceptación parcial
                  </Button>
                </div>
              ) : null}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
