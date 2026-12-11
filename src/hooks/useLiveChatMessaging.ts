"use client";

import { useRef, useState, type MutableRefObject } from "react";
import { toast } from "sonner";
import { generateChatClientId, type ChatMessage, type ChatSession } from "@/logic/receipt-chat-client";

interface UseLiveChatMessagingDeps {
  session: ChatSession | null;
  isAdmin: boolean;
  currentUserName: string;
  messagesMapRef: MutableRefObject<Map<string, ChatMessage>>;
  cursorRef: MutableRefObject<{ after: string; afterId: string } | null>;
  sendingRef: MutableRefObject<boolean>;
  backoffDelayRef: MutableRefObject<number>;
  syncMessagesToState: () => void;
  clearScheduledPoll: () => void;
  abortInFlightPoll: () => void;
  executePoll: () => Promise<void>;
  scrollToBottom: () => void;
}

/** Optimistic send and retry workflow for live chat messages. */
export function useLiveChatMessaging(deps: UseLiveChatMessagingDeps) {
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const doSendMessage = async (content: string, targetSessionId: string, clientId: string) => {
    setSending(true);
    deps.sendingRef.current = true;
    deps.clearScheduledPoll();
    deps.abortInFlightPoll();

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content, sessionId: targetSessionId, clientId }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error || "Failed to send message.");
      const serverMsg: ChatMessage = data.data;
      deps.messagesMapRef.current.delete(clientId);
      deps.messagesMapRef.current.set(serverMsg.id, { ...serverMsg, status: "sent" });
      const cur = deps.cursorRef.current;
      if (!cur || new Date(serverMsg.createdAt).getTime() >= new Date(cur.after).getTime()) {
        deps.cursorRef.current = { after: serverMsg.createdAt, afterId: serverMsg.id };
      }
      deps.syncMessagesToState();
    } catch (err: unknown) {
      const existing = deps.messagesMapRef.current.get(clientId);
      if (existing) {
        deps.messagesMapRef.current.set(clientId, { ...existing, status: "failed" });
        deps.syncMessagesToState();
      }
      toast.error(err instanceof Error ? err.message : "Failed to send message.");
    } finally {
      setSending(false);
      deps.sendingRef.current = false;
      inputRef.current?.focus();
      deps.backoffDelayRef.current = 3000;
      deps.executePoll();
    }
  };

  const sendMessage = async (e?: React.FormEvent) => {
    e?.preventDefault();
    const content = input.trim();
    if (!content || !deps.session?.id || sending) return;
    const clientId = generateChatClientId();
    setInput("");
    deps.messagesMapRef.current.set(clientId, {
      id: clientId,
      sessionId: deps.session.id,
      senderName: deps.currentUserName,
      senderRole: deps.isAdmin ? "ADMIN" : "MEMBER",
      content,
      createdAt: new Date().toISOString(),
      clientId,
      status: "pending",
    });
    deps.syncMessagesToState();
    deps.scrollToBottom();
    await doSendMessage(content, deps.session.id, clientId);
  };

  const retrySendMessage = async (msg: ChatMessage) => {
    if (!deps.session?.id || !msg.clientId) return;
    deps.messagesMapRef.current.set(msg.clientId, { ...msg, status: "pending" });
    deps.syncMessagesToState();
    await doSendMessage(msg.content, deps.session.id, msg.clientId);
  };

  return { input, setInput, sending, inputRef, sendMessage, retrySendMessage };
}
