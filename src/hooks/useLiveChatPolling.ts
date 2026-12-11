"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import {
  buildChatPollUrl,
  mergeServerChatMessages,
  retainOptimisticMessages,
  sortChatMessages,
  type ChatMessage,
  type ChatSession,
} from "@/logic/receipt-chat-client";

/** Manage live chat polling, abort controllers, backoff, visibility pause, and session start/stop. */
export function useLiveChatPolling() {
  const [session, setSession] = useState<ChatSession | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [sessionTitle, setSessionTitle] = useState("Live Community Chat");

  const messagesMapRef = useRef<Map<string, ChatMessage>>(new Map());
  const cursorRef = useRef<{ after: string; afterId: string } | null>(null);
  const pollTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const inFlightRef = useRef<boolean>(false);
  const pollAbortControllerRef = useRef<AbortController | null>(null);
  const sendingRef = useRef<boolean>(false);
  const backoffDelayRef = useRef<number>(3000);
  const isMountedRef = useRef<boolean>(true);
  const sessionIdRef = useRef<string | null>(null);
  const executePollRef = useRef<() => Promise<void>>(async () => {});

  const syncMessagesToState = useCallback(() => {
    setMessages(sortChatMessages(Array.from(messagesMapRef.current.values())));
  }, []);

  const clearScheduledPoll = useCallback(() => {
    if (pollTimeoutRef.current) {
      clearTimeout(pollTimeoutRef.current);
      pollTimeoutRef.current = null;
    }
  }, []);

  const abortInFlightPoll = useCallback(() => {
    if (pollAbortControllerRef.current) {
      pollAbortControllerRef.current.abort();
      pollAbortControllerRef.current = null;
    }
    inFlightRef.current = false;
  }, []);

  const scheduleNextPoll = useCallback((delayMs: number) => {
    clearScheduledPoll();
    if (!isMountedRef.current) return;
    if (typeof document !== "undefined" && document.visibilityState === "hidden") return;
    pollTimeoutRef.current = setTimeout(() => { executePollRef.current(); }, delayMs);
  }, [clearScheduledPoll]);

  const mergeIncoming = useCallback((incoming: ChatMessage[]) => {
    const nextCursor = mergeServerChatMessages(messagesMapRef.current, incoming);
    if (!nextCursor) return;
    cursorRef.current = nextCursor;
    syncMessagesToState();
  }, [syncMessagesToState]);

  const handleFullSessionLoad = useCallback((chatSession: ChatSession) => {
    setSession(chatSession);
    sessionIdRef.current = chatSession.id;
    const pendingOrFailed = retainOptimisticMessages(messagesMapRef.current, chatSession.id);
    messagesMapRef.current.clear();
    for (const p of pendingOrFailed) messagesMapRef.current.set(p.id, p);
    if (chatSession.messages && chatSession.messages.length > 0) {
      mergeIncoming(chatSession.messages);
    } else {
      cursorRef.current = null;
      syncMessagesToState();
    }
  }, [mergeIncoming, syncMessagesToState]);

  const executePoll = useCallback(async () => {
    if (!isMountedRef.current) return;
    if (typeof document !== "undefined" && document.visibilityState === "hidden") return;
    if (sendingRef.current) { scheduleNextPoll(3000); return; }
    if (inFlightRef.current) return;

    inFlightRef.current = true;
    const controller = new AbortController();
    pollAbortControllerRef.current = controller;

    try {
      const res = await fetch(buildChatPollUrl(cursorRef.current), { signal: controller.signal });
      if (!res.ok) throw new Error(`Poll failed: ${res.status}`);
      const data = await res.json();
      if (data.success && data.data) {
        const chatSession: ChatSession = data.data;
        if ((sessionIdRef.current && sessionIdRef.current !== chatSession.id) || !cursorRef.current) {
          handleFullSessionLoad(chatSession);
        } else {
          setSession(chatSession);
          if (chatSession.messages && chatSession.messages.length > 0) mergeIncoming(chatSession.messages);
        }
        backoffDelayRef.current = 3000;
      } else {
        setSession(null);
        sessionIdRef.current = null;
      }
      scheduleNextPoll(backoffDelayRef.current);
    } catch (err: unknown) {
      if ((err instanceof Error && err.name === "AbortError") || controller.signal.aborted) return;
      backoffDelayRef.current = Math.min(backoffDelayRef.current * 2, 30000);
      scheduleNextPoll(backoffDelayRef.current);
    } finally {
      inFlightRef.current = false;
      if (pollAbortControllerRef.current === controller) pollAbortControllerRef.current = null;
      setLoading(false);
    }
  }, [handleFullSessionLoad, mergeIncoming, scheduleNextPoll]);

  executePollRef.current = executePoll;

  useEffect(() => {
    isMountedRef.current = true;
    executePoll();
    return () => {
      isMountedRef.current = false;
      clearScheduledPoll();
      abortInFlightPoll();
    };
  }, [executePoll, clearScheduledPoll, abortInFlightPoll]);

  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.visibilityState === "hidden") {
        clearScheduledPoll();
        abortInFlightPoll();
      } else if (document.visibilityState === "visible" && !sendingRef.current) {
        backoffDelayRef.current = 3000;
        executePoll();
      }
    };
    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () => document.removeEventListener("visibilitychange", handleVisibilityChange);
  }, [executePoll, clearScheduledPoll, abortInFlightPoll]);

  const startSession = async () => {
    const res = await fetch("/api/chat/session", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "start", title: sessionTitle }),
    });
    const data = await res.json();
    if (!data.success) { toast.error("Failed to start session."); return; }
    toast.success("Chat session started! Members can now join.");
    clearScheduledPoll();
    abortInFlightPoll();
    messagesMapRef.current.clear();
    cursorRef.current = null;
    sessionIdRef.current = data.data.id;
    setMessages([]);
    backoffDelayRef.current = 3000;
    executePoll();
  };

  const stopSession = async () => {
    if (!confirm("End this chat session? Members won't be able to chat after this.")) return;
    const res = await fetch("/api/chat/session", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "stop" }),
    });
    const data = await res.json();
    if (!data.success) return;
    toast.success("Session ended.");
    clearScheduledPoll();
    abortInFlightPoll();
    backoffDelayRef.current = 3000;
    executePoll();
  };

  return {
    session, messages, loading, sessionTitle, setSessionTitle,
    messagesMapRef, cursorRef, sendingRef, backoffDelayRef,
    syncMessagesToState, clearScheduledPoll, abortInFlightPoll, executePoll,
    startSession, stopSession,
  };
}
