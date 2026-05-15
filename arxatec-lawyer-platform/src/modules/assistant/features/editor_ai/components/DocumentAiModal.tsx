import { useState, useRef, useEffect } from "react";
import { type Editor } from "arxatec-ui";
import { toast } from "sonner";
import {
  Sparkles,
  X,
  Send,
  Loader2,
  Trash2,
  Check,
  ChevronDown,
  EllipsisVertical,
  PenLine,
  Plus,
  Square,
  Copy,
  ThumbsUp,
  ThumbsDown,
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import {
  Button,
  cn,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  Input,
} from "arxatec-ui";

import {
  createConversation,
  deleteConversation as deleteConversationApi,
  getAssistantMessages,
  updateConversation,
  getAssistantConversations,
} from "../../chat_assistant/services";

export interface Message {
  role: "user" | "assistant";
  content: string;
}

export interface Conversation {
  id: string;
  title: string;
  messages: Message[];
  updatedAt: number;
}

export interface DocumentAiModalProps {
  editor: Editor | null;
  workspaceId?: string;
  isOpen: boolean;
  onClose: () => void;
  onCommand: (
    prompt: string,
    fullContent: string,
    history: Message[],
    conversationId?: string,
  ) => Promise<string>;
}

export const DocumentAiModal = ({
  editor,
  workspaceId,
  isOpen,
  onClose,
  onCommand,
}: DocumentAiModalProps) => {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isHistoryLoading, setIsHistoryLoading] = useState(false);
  const [isRenameOpen, setIsRenameOpen] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  const activeConversation =
    conversations.find((c) => c.id === activeId) || null;
  const messages = activeConversation?.messages || [];

  const copyToClipboard = async (text: string) => {
    try {
      let contentToCopy = text;
      try {
        const parsed = JSON.parse(text);
        if (parsed.content) contentToCopy = parsed.content;
      } catch {
        /* ignore */
      }

      await navigator.clipboard.writeText(
        contentToCopy.replace(/<[^>]*>/g, ""),
      );
      toast.success("Contenido copiado");
    } catch {
      toast.error("Error al copiar");
    }
  };

  const showSoonToast = () => toast.info("Función próximamente disponible");

  useEffect(() => {
    if (isOpen && workspaceId) {
      getAssistantConversations(workspaceId)
        .then((data) => {
          setConversations(
            data.map((c) => ({
              id: c.id,
              title: c.title || "Nueva consulta",
              messages: [],
              updatedAt: new Date(c.updated_at).getTime(),
            })),
          );
        })
        .catch((err) => console.error("Error loading conversations:", err));
    }
  }, [isOpen, workspaceId]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isLoading]);

  const handleNewChat = async () => {
    if (!workspaceId) return;
    try {
      const { id } = await createConversation(workspaceId, "Nueva consulta");
      const newConv: Conversation = {
        id,
        title: "Nueva consulta",
        messages: [],
        updatedAt: Date.now(),
      };
      setConversations((prev) => [newConv, ...prev]);
      setActiveId(id);
    } catch (err) {
      console.error("Error creating conversation:", err);
    }
  };

  useEffect(() => {
    if (activeId && workspaceId && isOpen) {
      setIsHistoryLoading(true);
      getAssistantMessages(workspaceId, activeId)
        .then((msgs) => {
          setConversations((prev) =>
            prev.map((c) =>
              c.id === activeId
                ? {
                    ...c,
                    messages: msgs.map((m) => ({
                      role: m.role === "lawyer" ? "user" : "assistant",
                      content: m.content,
                    })),
                  }
                : c,
            ),
          );
        })
        .catch((err) => console.error("Error fetching messages:", err))
        .finally(() => setIsHistoryLoading(false));
    }
  }, [activeId, workspaceId, isOpen]);

  useEffect(() => {
    if (isOpen && !activeId && conversations.length > 0) {
      setActiveId(conversations[0].id);
    }
  }, [isOpen, conversations.length, activeId]);

  const handleSend = async () => {
    if (!input.trim() || isLoading || !editor) return;

    let currentActiveId = activeId;
    let isNewChat = false;

    if (!currentActiveId && workspaceId) {
      try {
        const { id } = await createConversation(workspaceId, "Nueva consulta");
        const newConv: Conversation = {
          id,
          title: "Nueva consulta",
          messages: [],
          updatedAt: Date.now(),
        };
        setConversations((prev) => [newConv, ...prev]);
        setActiveId(id);
        currentActiveId = id;
        isNewChat = true;
      } catch (err) {
        console.error("Error creating conversation on send:", err);
        toast.error("Error al iniciar la conversación");
        return;
      }
    }

    if (!currentActiveId) return;

    const userMessage: Message = { role: "user", content: input };

    setConversations((prev) =>
      prev.map((c) => {
        if (c.id === currentActiveId) {
          const isFirst = c.messages.length === 0 || isNewChat;
          const generatedTitle = isFirst
            ? input.slice(0, 40) + (input.length > 40 ? "..." : "")
            : c.title;

          if (isFirst && workspaceId) {
            updateConversation(
              workspaceId,
              currentActiveId,
              generatedTitle,
            ).catch(console.error);
          }

          return {
            ...c,
            title: generatedTitle,
            messages: [...c.messages, userMessage],
            updatedAt: Date.now(),
          };
        }
        return c;
      }),
    );

    const currentInput = input;
    setInput("");
    setIsLoading(true);

    const abortController = new AbortController();
    abortControllerRef.current = abortController;

    try {
      const updatedMessages = [...messages, userMessage];
      const fullContent = editor.getHTML();
      const response = await onCommand(
        currentInput,
        fullContent,
        updatedMessages,
        activeId ?? undefined,
      );

      if (abortController.signal.aborted) return;

      let parsedResponse: {
        type: string;
        explanation: string;
        content: string;
        auto_apply?: boolean;
      } | null = null;
      try {
        parsedResponse = JSON.parse(response);
      } catch {
        const jsonMatch = response.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
          try {
            parsedResponse = JSON.parse(jsonMatch[0]);
          } catch {
            /* ignore */
          }
        }
      }

      if (!parsedResponse) {
        parsedResponse = {
          type: "answer",
          explanation: response,
          content: "",
          auto_apply: false,
        };
      }

      if (parsedResponse.auto_apply && editor) {
        let cleanedContent = parsedResponse.content
          .replace(
            /<center>(.*?)<\/center>/gi,
            '<p style="text-align: center">$1</p>',
          )
          .replace(/align="center"/gi, 'style="text-align: center"')
          .replace(/align="right"/gi, 'style="text-align: right"')
          .replace(/align="justify"/gi, 'style="text-align: justify"')
          .replace(
            /<li>\s*(<[^>]*>)*\s*(\d+|[a-zA-Z]|[ivxIVX]+)[\s.)-]\s*(<\/[^>]*>)*\s*/gi,
            "<li>$1",
          )
          .replace(/&nbsp;/g, " ");

        const emptyTagRegex =
          /<(p|h[1-6]|li|div|span|b|i|u)>\s*(<br\/?>|\s)*\s*<\/\1>/gi;
        let prev;
        do {
          prev = cleanedContent;
          cleanedContent = cleanedContent.replace(emptyTagRegex, "");
        } while (cleanedContent !== prev);

        if (
          !cleanedContent.includes("<li") &&
          cleanedContent.match(/^\d+[\s.)-]/m)
        ) {
          cleanedContent = cleanedContent.replace(
            /^\d+[\s.)-]\s*(.*)$/gm,
            "<li>$1</li>",
          );
          if (!cleanedContent.includes("<ol"))
            cleanedContent = `<ol>${cleanedContent}</ol>`;
        }

        if (
          parsedResponse.type === "insert" ||
          parsedResponse.type === "replace"
        ) {
          editor.chain().focus().insertContent(cleanedContent).run();
        } else if (parsedResponse.type === "rewrite") {
          editor.commands.setContent(cleanedContent);
        }
      }

      setConversations((prev) =>
        prev.map((c) => {
          if (c.id === currentActiveId) {
            return {
              ...c,
              messages: [
                ...c.messages,
                { role: "assistant", content: JSON.stringify(parsedResponse) },
              ],
            };
          }
          return c;
        }),
      );
    } catch (err) {
      console.error("Error en handleSend:", err);
      setConversations((prev) =>
        prev.map((c) => {
          if (c.id === currentActiveId) {
            return {
              ...c,
              messages: [
                ...c.messages,
                { role: "assistant", content: "Lo siento, hubo un error." },
              ],
            };
          }
          return c;
        }),
      );
    } finally {
      setIsLoading(false);
      abortControllerRef.current = null;
    }
  };

  const handleCancel = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      setIsLoading(false);
      abortControllerRef.current = null;
      toast.info("Generación cancelada");
    }
  };

  const deleteConversation = async (id: string) => {
    if (!workspaceId) return;
    try {
      await deleteConversationApi(workspaceId, id);
      const nextList = conversations.filter((c) => c.id !== id);
      setConversations(nextList);
      if (activeId === id) {
        setActiveId(nextList.length > 0 ? nextList[0].id : null);
      }
      toast.success("Conversación eliminada");
    } catch (err) {
      console.error("Error deleting conversation:", err);
      toast.error("Error al eliminar la conversación");
    }
  };

  const renameConversation = async () => {
    if (!activeId || !newTitle.trim() || !workspaceId) return;
    try {
      await updateConversation(workspaceId, activeId, newTitle);
      setConversations((prev) =>
        prev.map((c) => (c.id === activeId ? { ...c, title: newTitle } : c)),
      );
      setIsRenameOpen(false);
      toast.success("Título actualizado");
    } catch (err) {
      console.error("Error renaming conversation:", err);
      toast.error("Error al renombrar la conversación");
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/5 z-[9999]"
          />

          <motion.div
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 25, stiffness: 200 }}
            className="fixed top-0 right-0 bottom-0 w-[450px] bg-background border-l shadow-2xl z-[10000] flex flex-col"
          >
            <div className="px-6 py-4 border-b flex items-center justify-between bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-20">
              <div className="flex items-center gap-3 min-w-0">
                <div className="bg-primary/10 p-2 rounded-xl shrink-0">
                  <Sparkles className="w-5 h-5 text-primary" />
                </div>

                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <button className="flex items-center gap-2 hover:bg-muted/50 px-2 py-1 rounded-lg transition-colors min-w-0 text-left group">
                      <span className="text-sm font-semibold truncate max-w-[180px]">
                        {activeConversation?.title || "Nueva consulta"}
                      </span>
                      <ChevronDown className="w-4 h-4 text-muted-foreground group-hover:text-foreground transition-colors shrink-0" />
                    </button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="start" className="w-[280px]">
                    <div className="p-2 pb-1 text-[10px] font-bold text-muted-foreground uppercase tracking-wider">
                      Historial de chats
                    </div>
                    {conversations.map((c) => (
                      <DropdownMenuItem
                        key={c.id}
                        onClick={() => setActiveId(c.id)}
                        className={cn(
                          "gap-2",
                          activeId === c.id && "bg-muted font-medium",
                        )}
                      >
                        <span className="truncate">{c.title}</span>
                      </DropdownMenuItem>
                    ))}
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>

              <div className="flex items-center gap-1">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon" className="h-8 w-8">
                      <EllipsisVertical className="w-4 h-4 text-muted-foreground" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem
                      className="gap-2"
                      onClick={() => {
                        setNewTitle(activeConversation?.title || "");
                        setIsRenameOpen(true);
                      }}
                    >
                      <PenLine className="w-4 h-4" />
                      Renombrar
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      className="gap-2 text-destructive focus:text-destructive"
                      onClick={() => activeId && deleteConversation(activeId)}
                    >
                      <Trash2 className="w-4 h-4" />
                      Eliminar
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>

                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8"
                  onClick={onClose}
                >
                  <X className="w-4 h-4 text-muted-foreground" />
                </Button>
              </div>
            </div>

            <Dialog open={isRenameOpen} onOpenChange={setIsRenameOpen}>
              <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                  <DialogTitle>Renombrar chat</DialogTitle>
                </DialogHeader>
                <div className="py-4">
                  <Input
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    placeholder="Nuevo título..."
                    autoFocus
                    onKeyDown={(e) => e.key === "Enter" && renameConversation()}
                  />
                </div>
                <div className="flex justify-end gap-2">
                  <Button
                    variant="outline"
                    onClick={() => setIsRenameOpen(false)}
                  >
                    Cancelar
                  </Button>
                  <Button onClick={renameConversation}>Guardar</Button>
                </div>
              </DialogContent>
            </Dialog>

            <div
              ref={scrollRef}
              className="flex-1 overflow-y-auto p-6 space-y-8 select-text cursor-auto"
            >
              {isHistoryLoading ? (
                <div className="h-full flex flex-col items-center justify-center space-y-4">
                  <Loader2 className="w-6 h-6 animate-spin text-primary/40" />
                  <p className="text-xs text-muted-foreground">
                    Cargando historial...
                  </p>
                </div>
              ) : (
                messages.length === 0 && (
                  <div className="h-full flex flex-col items-center justify-center text-center space-y-4">
                    <div className="max-w-[280px] space-y-2">
                      <p className="text-base font-semibold">
                        ¿En qué puedo ayudarte hoy?
                      </p>
                      <p className="text-xs text-muted-foreground leading-relaxed">
                        Analizaré el documento completo para realizar ediciones
                        o responder dudas.
                      </p>
                    </div>
                  </div>
                )
              )}

              {messages.map((msg, i) => {
                let parsedMsg: {
                  type: string;
                  explanation: string;
                  content: string;
                  auto_apply?: boolean;
                } | null = null;
                if (msg.role === "assistant") {
                  try {
                    parsedMsg = JSON.parse(msg.content);
                  } catch {
                    const match = msg.content.match(
                      /```json\s*([\s\S]*?)\s*```/,
                    );
                    if (match && match[1]) {
                      try {
                        parsedMsg = JSON.parse(match[1]);
                      } catch {
                        /* ignore */
                      }
                    }
                    if (!parsedMsg) {
                      parsedMsg = {
                        type: "answer",
                        explanation: msg.content,
                        content: "",
                      };
                    }
                  }
                }

                const displayContent =
                  msg.role === "user"
                    ? msg.content
                    : parsedMsg?.explanation || "Procesando...";

                return (
                  <div
                    key={i}
                    className={cn(
                      "flex flex-col gap-1.5",
                      msg.role === "user" ? "items-end" : "items-start",
                    )}
                  >
                    <div
                      className={cn(
                        "max-w-[90%] transition-all",
                        msg.role === "user"
                          ? "bg-accent py-1.5 px-3 rounded-md text-sm text-foreground shadow-sm"
                          : "w-full group",
                      )}
                    >
                      <div
                        className={cn(
                          "prose prose-sm max-w-none",
                          msg.role === "assistant" ? "text-primary!" : "",
                        )}
                        dangerouslySetInnerHTML={{ __html: displayContent }}
                      />

                      {msg.role === "assistant" &&
                        parsedMsg &&
                        parsedMsg.type !== "answer" &&
                        !parsedMsg.auto_apply && (
                          <div className="mt-2 flex flex-col gap-3 w-full">
                            {parsedMsg.content && (
                              <div
                                className="text-sm prose prose-sm max-w-none dark:prose-invert"
                                dangerouslySetInnerHTML={{
                                  __html: parsedMsg.content,
                                }}
                              />
                            )}

                            <div className="flex justify-start">
                              <Button
                                size="sm"
                                variant="outline"
                                className="h-7 text-[10px] font-semibold gap-1.5 px-2.5 rounded-lg border-primary/20"
                                onClick={() => {
                                  if (!editor) return;
                                  if (
                                    parsedMsg.type === "insert" ||
                                    parsedMsg.type === "replace"
                                  ) {
                                    editor
                                      .chain()
                                      .focus()
                                      .insertContent(parsedMsg.content)
                                      .run();
                                  } else if (parsedMsg.type === "rewrite") {
                                    editor.commands.setContent(
                                      parsedMsg.content,
                                    );
                                  }
                                }}
                              >
                                <Check className="w-3 h-3" />
                                {parsedMsg.type === "insert"
                                  ? "Insertar Sugerencia"
                                  : parsedMsg.type === "replace"
                                    ? "Reemplazar Selección"
                                    : "Sobrescribir Documento"}
                              </Button>
                            </div>
                          </div>
                        )}
                      {msg.role === "assistant" && (
                        <div className="flex items-center gap-1 mt-2 opacity-0 group-hover:opacity-100 transition-opacity">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-7 w-7 text-muted-foreground hover:text-primary"
                            onClick={() => copyToClipboard(msg.content)}
                          >
                            <Copy className="h-3.5 w-3.5" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-7 w-7 text-muted-foreground hover:text-primary"
                            onClick={showSoonToast}
                          >
                            <ThumbsUp className="h-3.5 w-3.5" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-7 w-7 text-muted-foreground hover:text-primary"
                            onClick={showSoonToast}
                          >
                            <ThumbsDown className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}

              {isLoading && (
                <div className="flex items-center gap-3">
                  <Loader2 className="w-4 h-4 animate-spin text-primary" />
                  <span className="text-xs font-medium text-muted-foreground">
                    Procesando...
                  </span>
                </div>
              )}
            </div>

            <div className="p-6 bg-muted/5">
              <div className="bg-background border border-border rounded-2xl shadow-sm focus-within:ring-1 focus-within:ring-primary/20 transition-all overflow-hidden flex flex-col">
                <textarea
                  rows={3}
                  placeholder="Escribe tu instrucción..."
                  className="w-full bg-transparent px-5 pt-4 pb-2 text-sm focus:outline-none resize-none min-h-[80px]"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      handleSend();
                    }
                  }}
                />

                <div className="px-3 pb-3 flex items-center justify-between">
                  <div className="flex items-center gap-1">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={handleNewChat}
                      className="h-8 w-8 rounded-lg text-muted-foreground hover:text-primary transition-colors"
                      title="Nuevo chat"
                    >
                      <Plus className="w-5 h-5" />
                    </Button>
                  </div>

                  <div className="flex items-center">
                    {isLoading ? (
                      <Button
                        size="icon"
                        variant="ghost"
                        className="h-9 w-9 rounded-xl text-destructive hover:bg-destructive/10 animate-pulse"
                        onClick={handleCancel}
                      >
                        <Square className="w-4 h-4 fill-current" />
                      </Button>
                    ) : (
                      <Button
                        size="icon"
                        className="h-9 w-9 rounded-xl shadow-md bg-primary hover:bg-primary/90 transition-all"
                        disabled={!input.trim()}
                        onClick={handleSend}
                      >
                        <Send className="w-4.5 h-4.5" />
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};
