"use client";

import { useCallback, useEffect, useRef } from "react";
import { useLiveChatPolling } from "@/hooks/useLiveChatPolling";
import { useLiveChatMessaging } from "@/hooks/useLiveChatMessaging";
import { LiveChatHeader, LiveChatInputBar, LiveChatMessageList } from "./LiveChatViews";

interface LiveChatBoxProps {
  isAdmin?: boolean;
  currentUserName: string;
}

export function LiveChatBox({ isAdmin = false, currentUserName }: LiveChatBoxProps) {
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, []);

  const polling = useLiveChatPolling();
  const messaging = useLiveChatMessaging({
    session: polling.session,
    isAdmin,
    currentUserName,
    messagesMapRef: polling.messagesMapRef,
    cursorRef: polling.cursorRef,
    sendingRef: polling.sendingRef,
    backoffDelayRef: polling.backoffDelayRef,
    syncMessagesToState: polling.syncMessagesToState,
    clearScheduledPoll: polling.clearScheduledPoll,
    abortInFlightPoll: polling.abortInFlightPoll,
    executePoll: polling.executePoll,
    scrollToBottom,
  });

  useEffect(() => {
    scrollToBottom();
  }, [polling.messages, scrollToBottom]);

  return (
    <div className="flex flex-col h-full bg-[#023727] rounded-2xl overflow-hidden border border-brand-neutral-800/60 shadow-2xl">
      <LiveChatHeader
        session={polling.session}
        isAdmin={isAdmin}
        sessionTitle={polling.sessionTitle}
        onTitleChange={polling.setSessionTitle}
        onStart={polling.startSession}
        onStop={polling.stopSession}
      />
      <LiveChatMessageList
        loading={polling.loading}
        session={polling.session}
        messages={polling.messages}
        isAdmin={isAdmin}
        currentUserName={currentUserName}
        onRetry={messaging.retrySendMessage}
        messagesEndRef={messagesEndRef}
      />
      <LiveChatInputBar
        isLive={Boolean(polling.session?.isLive)}
        input={messaging.input}
        onInputChange={messaging.setInput}
        sending={messaging.sending}
        inputRef={messaging.inputRef}
        onSubmit={messaging.sendMessage}
      />
    </div>
  );
}
