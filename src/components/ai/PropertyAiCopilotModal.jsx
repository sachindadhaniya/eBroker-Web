"use client";

import React, { useState, useRef, useEffect } from "react";
import {
  Sparkles, Send, X, User,
  ShieldCheck, RefreshCw
} from "lucide-react";
import { getApiBaseUrl } from "@/utils/apiBase";

/**
 * Square29 AI Copilot Floating Assistant
 * Multi-LLM powered intelligent conversational advisor for properties, RERA, and market valuations.
 */
export default function PropertyAiCopilotModal({ isOpen, onClose, initialContext = {} }) {
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      content: "Hello! I am **Square29 AI Copilot**, your real estate intelligence assistant. Ask me about property prices, RERA compliance, carpet area calculations, or festive launch offers!",
      timestamp: ""
    }
  ]);

  useEffect(() => {
    const timeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    setMessages((prev) =>
      prev.map((m, idx) => (idx === 0 && !m.timestamp ? { ...m, timestamp: timeStr } : m))
    );
  }, []);
  const [inputQuery, setInputQuery] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  if (!isOpen) return null;

  const handleSend = async (e) => {
    e?.preventDefault();
    const query = inputQuery.trim();
    if (!query || isLoading) return;

    const userMsg = {
      role: "user",
      content: query,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputQuery("");
    setIsLoading(true);

    try {
      const baseUrl = getApiBaseUrl();
      const res = await fetch(`${baseUrl}/v1/ai/copilot/ask`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          query: query,
          context: initialContext
        })
      });

      const data = await res.json().catch(() => null);
      if (!res.ok || !data || data?.error || data?.success === false) {
        throw new Error(data?.message || `Copilot error (${res.status})`);
      }
      const replyText = data?.response || "I have analyzed the current market data. How else can I assist your property search?";

      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: replyText,
          provider: data?.provider_used || "square29_live_db",
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: "Sorry, I encountered a temporary connection issue. Please verify your internet or try asking again in a moment.",
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed bottom-6 right-6 z-50 w-full max-w-md bg-white rounded-2xl shadow-2xl border border-gray-200 overflow-hidden flex flex-col h-[560px] animate-in fade-in slide-in-from-bottom-4 duration-200">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-indigo-700 p-4 text-white flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-white/20 backdrop-blur-md">
            <Sparkles className="w-5 h-5 text-amber-300" />
          </div>
          <div>
            <h4 className="font-bold text-sm tracking-tight flex items-center gap-1.5">
              Square29 AI Copilot
              <span className="text-[10px] bg-amber-400 text-amber-950 font-extrabold px-1.5 py-0.2 rounded-full">Pro</span>
            </h4>
            <p className="text-[11px] text-blue-100 flex items-center gap-1">
              <ShieldCheck className="w-3 h-3 text-emerald-300" /> Multi-LLM Real Estate Intelligence
            </p>
          </div>
        </div>

        <button
          onClick={onClose}
          className="p-1.5 rounded-lg hover:bg-white/20 transition text-white/80 hover:text-white"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Messages Scroll Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3.5 bg-slate-50/60">
        {messages.map((m, idx) => (
          <div
            key={idx}
            className={`flex gap-2.5 ${m.role === "user" ? "justify-end" : "justify-start"}`}
          >
            {m.role === "assistant" && (
              <div className="w-7 h-7 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center shrink-0 mt-0.5 font-bold text-xs">
                AI
              </div>
            )}
            <div
              className={`max-w-[82%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed ${
                m.role === "user"
                  ? "bg-blue-600 text-white rounded-tr-none shadow-xs"
                  : "bg-white text-gray-800 border border-gray-200/80 rounded-tl-none shadow-2xs"
              }`}
            >
              <div className="whitespace-pre-line">
                {String(m.content || "")
                  .split(/(\*\*[^*]+\*\*)/g)
                  .map((part, pIdx) =>
                    part.startsWith("**") && part.endsWith("**") ? (
                      <strong key={pIdx} className="font-semibold">
                        {part.slice(2, -2)}
                      </strong>
                    ) : (
                      part
                    )
                  )}
              </div>
              <div className="flex items-center justify-between gap-3 mt-1.5 pt-1 border-t border-black/5 text-[9px] opacity-70">
                <span>{m.timestamp}</span>
                {m.provider && <span className="font-mono uppercase">{m.provider}</span>}
              </div>
            </div>
            {m.role === "user" && (
              <div className="w-7 h-7 rounded-full bg-slate-200 text-slate-700 flex items-center justify-center shrink-0 mt-0.5 text-xs">
                <User className="w-3.5 h-3.5" />
              </div>
            )}
          </div>
        ))}
        {isLoading && (
          <div className="flex gap-2 items-center text-xs text-gray-500 italic p-2 bg-white rounded-xl border border-gray-100 w-fit">
            <RefreshCw className="w-3.5 h-3.5 animate-spin text-blue-600" />
            Analyzing real estate market records...
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Tray */}
      <form onSubmit={handleSend} className="p-3 bg-white border-t border-gray-100 flex items-center gap-2">
        <input
          type="text"
          value={inputQuery}
          onChange={(e) => setInputQuery(e.target.value)}
          placeholder="Ask AI Copilot about properties, RERA, or loans..."
          className="flex-1 px-3.5 py-2 text-xs border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition"
        />
        <button
          type="submit"
          disabled={isLoading || !inputQuery.trim()}
          className="p-2.5 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 text-white rounded-xl shadow-xs transition"
        >
          <Send className="w-3.5 h-3.5" />
        </button>
      </form>
    </div>
  );
}
