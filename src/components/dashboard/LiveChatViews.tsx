import type { RefObject } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { AlertCircle, Clock, Loader2, Radio, RotateCcw, Send, StopCircle, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CHAT_ROLE_COLORS, CHAT_ROLE_LABELS, type ChatMessage, type ChatSession } from "@/logic/receipt-chat-client";

const formatTime = (iso: string) => new Date(iso).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" });

/** Live chat header with active indicator and staff session controls. */
export function LiveChatHeader({
  session, isAdmin, sessionTitle, onTitleChange, onStart, onStop,
}: {
  session: ChatSession | null; isAdmin: boolean; sessionTitle: string;
  onTitleChange: (v: string) => void; onStart: () => void; onStop: () => void;
}) {
  return (
    <div className="px-5 py-4 border-b border-brand-neutral-800/60 flex items-center justify-between shrink-0 bg-[#0d1526]">
      <div className="flex items-center gap-3">
        <div className={`w-3 h-3 rounded-full transition-colors ${session?.isLive ? "bg-emerald-500 shadow-[0_0_8px_rgba(34,197,94,0.7)] animate-pulse" : "bg-brand-neutral-600"}`} />
        <div>
          <p className="text-white font-serif font-bold text-base tracking-wide">{session?.title || "Live Chat"}</p>
          <p className="text-[10px] text-brand-neutral-400 uppercase tracking-widest font-semibold mt-0.5">{session?.isLive ? "Session Active" : "No Active Session"}</p>
        </div>
      </div>
      {isAdmin && (
        <div className="flex items-center gap-2">
          {!session?.isLive ? (
            <div className="flex items-center gap-2">
              <input value={sessionTitle} onChange={(e) => onTitleChange(e.target.value)} placeholder="Session title..." className="text-xs bg-brand-neutral-800/60 border border-brand-neutral-700/50 rounded-lg px-3 py-1.5 text-brand-neutral-300 placeholder:text-brand-neutral-500 outline-none focus:border-amber-500/50 w-36" />
              <Button size="sm" onClick={onStart} className="h-8 px-3 text-xs bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg gap-1.5 font-bold"><Radio className="w-3 h-3" /> Go Live</Button>
            </div>
          ) : (
            <Button size="sm" onClick={onStop} className="h-8 px-3 text-xs bg-rose-600/80 hover:bg-rose-700 text-white rounded-lg gap-1.5 font-bold border border-rose-500/30"><StopCircle className="w-3 h-3" /> End Session</Button>
          )}
        </div>
      )}
    </div>
  );
}

function ChatBubbleItem({ msg, isSelf, showSender, onRetry }: {
  msg: ChatMessage; isSelf: boolean; showSender: boolean; onRetry: (m: ChatMessage) => void;
}) {
  const isAdminMsg = ["SUPER_ADMIN", "ADMIN", "MANAGER"].includes(msg.senderRole);
  const bubbleClass = isSelf
    ? msg.status === "failed"
      ? "bg-rose-950/80 text-rose-100 border border-rose-500/40 rounded-br-md"
      : msg.status === "pending" ? "bg-amber-600/70 text-amber-100 rounded-br-md" : "bg-amber-600 text-white rounded-br-md"
    : isAdminMsg ? "bg-brand-neutral-700/80 text-white border border-amber-500/20 rounded-bl-md" : "bg-brand-neutral-800 text-brand-neutral-200 rounded-bl-md";

  return (
    <motion.div initial={{ opacity: 0, y: 10, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ duration: 0.25, ease: "easeOut" }} className={`flex flex-col ${isSelf ? "items-end" : "items-start"}`}>
      {showSender && (
        <div className={`flex items-center gap-1.5 mb-1 ${isSelf ? "flex-row-reverse" : ""}`}>
          <div className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold shrink-0 ${isAdminMsg ? "bg-amber-500/20 text-amber-400" : "bg-blue-500/20 text-blue-400"}`}>{msg.senderName.charAt(0).toUpperCase()}</div>
          <span className={`text-[11px] font-bold ${CHAT_ROLE_COLORS[msg.senderRole] || "text-brand-neutral-400"}`}>{msg.senderName}</span>
          <span className="text-[9px] text-brand-neutral-600 uppercase tracking-wider font-semibold">{CHAT_ROLE_LABELS[msg.senderRole] || msg.senderRole}</span>
        </div>
      )}
      <div className={`flex items-end gap-1.5 ${isSelf ? "flex-row-reverse" : ""}`}>
        <div className={`max-w-[75%] px-4 py-2.5 rounded-2xl text-sm leading-relaxed shadow-sm ${bubbleClass}`}>{msg.content}</div>
        <div className={`flex flex-col shrink-0 mb-1 ${isSelf ? "items-end" : "items-start"}`}>
          <span className="text-[9px] text-brand-neutral-600">{formatTime(msg.createdAt)}</span>
          {msg.status === "pending" && <span className="text-[9px] text-amber-400 flex items-center gap-1 mt-0.5"><Loader2 className="w-2.5 h-2.5 animate-spin" /> Sending...</span>}
          {msg.status === "failed" && (
            <div className="flex items-center gap-1.5 mt-0.5">
              <span className="text-[9px] text-rose-400 font-medium flex items-center gap-0.5"><AlertCircle className="w-2.5 h-2.5" /> Failed</span>
              <button type="button" onClick={() => onRetry(msg)} className="text-[10px] text-amber-400 hover:text-amber-300 font-semibold flex items-center gap-1 bg-brand-neutral-800/80 px-1.5 py-0.5 rounded border border-amber-500/30 cursor-pointer transition-colors" title="Retry sending this message">
                <RotateCcw className="w-2.5 h-2.5" /> Retry
              </button>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}

/** Scrollable message feed with loading, offline, and empty states. */
export function LiveChatMessageList({
  loading, session, messages, isAdmin, currentUserName, onRetry, messagesEndRef,
}: {
  loading: boolean; session: ChatSession | null; messages: ChatMessage[];
  isAdmin: boolean; currentUserName: string; onRetry: (m: ChatMessage) => void;
  messagesEndRef: RefObject<HTMLDivElement | null>;
}) {
  return (
    <div className="flex-1 overflow-y-auto p-4 space-y-3 custom-scrollbar">
      {loading ? (
        <div className="flex items-center justify-center h-full"><Loader2 className="w-6 h-6 text-amber-500 animate-spin" /></div>
      ) : !session?.isLive && messages.length === 0 ? (
        <div className="flex flex-col items-center justify-center h-full gap-4 text-center px-6">
          <div className="w-16 h-16 rounded-full bg-brand-neutral-800/60 flex items-center justify-center"><Users className="w-7 h-7 text-brand-neutral-500" strokeWidth={1.5} /></div>
          <div>
            <p className="text-brand-neutral-300 font-serif font-bold text-lg">No Live Session</p>
            <p className="text-brand-neutral-500 text-sm mt-1">{isAdmin ? "Start a session to begin chatting with members." : "An admin hasn't started a chat session yet. Check back soon!"}</p>
          </div>
        </div>
      ) : messages.length === 0 ? (
        <div className="flex flex-col items-center justify-center h-full"><p className="text-brand-neutral-500 text-sm font-medium">No messages yet. Say hello! 👋</p></div>
      ) : (
        <AnimatePresence initial={false}>
          {messages.map((msg, idx) => {
            const prevMsg = idx > 0 ? messages[idx - 1] : null;
            return <ChatBubbleItem key={msg.id} msg={msg} isSelf={msg.senderName === currentUserName} showSender={!prevMsg || prevMsg.senderName !== msg.senderName} onRetry={onRetry} />;
          })}
        </AnimatePresence>
      )}
      <div ref={messagesEndRef} />
    </div>
  );
}

/** Chat composer bar or offline status notice. */
export function LiveChatInputBar({
  isLive, input, onInputChange, sending, inputRef, onSubmit,
}: {
  isLive: boolean; input: string; onInputChange: (v: string) => void;
  sending: boolean; inputRef: RefObject<HTMLInputElement | null>; onSubmit: (e?: React.FormEvent) => void;
}) {
  return (
    <div className="p-4 border-t border-brand-neutral-800/60 bg-[#0d1526] shrink-0">
      {isLive ? (
        <form onSubmit={onSubmit} className="flex gap-2 items-center">
          <input
            ref={inputRef}
            value={input}
            onChange={(e) => onInputChange(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); onSubmit(); } }}
            placeholder="Type a message..."
            className="flex-1 bg-brand-neutral-800/70 border border-brand-neutral-700/50 rounded-xl px-4 py-2.5 text-sm text-white placeholder:text-brand-neutral-500 outline-none focus:border-amber-500/60 focus:bg-brand-neutral-800 transition-colors"
            maxLength={500}
            autoComplete="off"
          />
          <Button type="submit" disabled={!input.trim() || sending} size="sm" className="h-10 w-10 p-0 rounded-xl bg-amber-600 hover:bg-amber-700 disabled:opacity-40 disabled:cursor-not-allowed text-white shrink-0 transition-all">
            {sending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
          </Button>
        </form>
      ) : (
        <div className="flex items-center justify-center gap-2 py-1"><Clock className="w-4 h-4 text-brand-neutral-600" /><p className="text-brand-neutral-500 text-xs font-medium">Chat is offline</p></div>
      )}
    </div>
  );
}
