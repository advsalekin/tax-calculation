import React, { useState, useRef, useEffect } from "react";
import { Send, Sparkles, HelpCircle, ArrowRight, Loader2, Link as LinkIcon, AlertCircle } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { TaxInputs, TaxResults } from "../types";

interface Message {
  role: "user" | "assistant";
  text: string;
  citations?: Array<{ title: string; uri: string }>;
}

interface TaxAssistantProps {
  currentInputs?: TaxInputs;
  currentResults?: TaxResults;
}

const SUGGESTIONS = [
  "How is the salary exemption calculated under Income Tax Act 2023?",
  "What is the maximum investment rebate I can get?",
  "When does the net wealth surcharge apply in Bangladesh?",
  "Is the festival bonus fully taxable?"
];

export default function TaxAssistant({ currentInputs, currentResults }: TaxAssistantProps) {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "assistant",
      text: "Hello! I am your AI Bangladesh Tax Assistant. I can help answer questions about the **Income Tax Act 2023**, investment rebates, house rent/medical exemptions, net wealth surcharges, and other tax laws. Feel free to ask or click one of the suggested questions below!"
    }
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, loading]);

  const handleSend = async (textToSend: string) => {
    if (!textToSend.trim()) return;

    setError(null);
    setInput("");
    setLoading(true);

    // Append user message
    setMessages((prev) => [...prev, { role: "user", text: textToSend }]);

    try {
      const response = await fetch("/api/ask-assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question: textToSend,
          context: currentResults ? {
            inputs: currentInputs,
            results: {
              grossSalary: currentResults.grossSalary,
              netTaxableSalary: currentResults.netTaxableSalary,
              totalTaxPayable: currentResults.totalTaxPayable,
              taxRebate: currentResults.taxRebate,
              surchargeAmount: currentResults.surchargeAmount
            }
          } : undefined
        })
      });

      if (!response.ok) {
        throw new Error("Failed to get response from AI. Please try again.");
      }

      const data = await response.json();
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          text: data.answer || "Sorry, I could not generate an answer.",
          citations: data.citations
        }
      ]);
    } catch (err: any) {
      console.error(err);
      setError(err.message || "An error occurred.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-[600px] border border-slate-200 rounded bg-white shadow-xs overflow-hidden" id="tax-ai-assistant">
      {/* Header */}
      <div className="bg-slate-900 border-b border-slate-800 px-4 py-2.5 flex items-center justify-between text-white">
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 bg-emerald-600 rounded flex items-center justify-center shadow-inner">
            <Sparkles className="w-4 h-4 text-white" />
          </div>
          <div>
            <h3 className="font-bold text-xs uppercase tracking-wider">NBR AI Tax Consultant</h3>
            <p className="text-[10px] text-slate-400 flex items-center gap-1">
              <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-pulse" />
              Gemini 2.5 Active Grounded Agent
            </p>
          </div>
        </div>
        <HelpCircle className="w-4 h-4 text-slate-400" />
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-slate-50/50">
        <AnimatePresence initial={false}>
          {messages.map((msg, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2 }}
              className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
            >
              <div
                className={`max-w-[85%] rounded px-3 py-2 text-xs shadow-xs leading-relaxed ${
                  msg.role === "user"
                    ? "bg-emerald-600 text-white rounded-br-none"
                    : "bg-white border border-slate-200 text-slate-800 rounded-bl-none"
                }`}
              >
                {/* Markdown body styled inline */}
                <div className="whitespace-pre-wrap">
                  {msg.text}
                </div>

                {/* Citations */}
                {msg.citations && msg.citations.length > 0 && (
                  <div className="mt-2.5 pt-2 border-t border-slate-100 text-[11px]">
                    <p className="font-bold text-slate-500 mb-1.5 flex items-center gap-1">
                      <LinkIcon className="w-3 h-3" /> Grounded Citations:
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {msg.citations.map((cite, cIndex) => (
                        <a
                          key={cIndex}
                          href={cite.uri}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 bg-slate-100 hover:bg-slate-200 text-slate-600 px-1.5 py-0.5 rounded transition-colors font-semibold"
                        >
                          <span className="truncate max-w-[120px] font-medium">{cite.title}</span>
                        </a>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          ))}

          {loading && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex justify-start"
            >
              <div className="bg-white border border-slate-200 rounded px-3 py-2 text-xs text-slate-500 flex items-center gap-2 shadow-xs">
                <Loader2 className="w-3.5 h-3.5 animate-spin text-emerald-600" />
                <span>Consulting National Board of Revenue rules...</span>
              </div>
            </motion.div>
          )}

          {error && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex justify-center"
            >
              <div className="bg-red-50 text-red-700 rounded px-3 py-2 text-xs flex items-center gap-2 border border-red-100">
                <AlertCircle className="w-4 h-4 shrink-0 text-red-600" />
                <span>{error}</span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
        <div ref={messagesEndRef} />
      </div>

      {/* Suggested Questions */}
      {messages.length === 1 && !loading && (
        <div className="px-4 py-2.5 bg-white border-t border-slate-200">
          <p className="text-[10px] text-slate-400 mb-1.5 font-bold uppercase tracking-wider">Common Questions:</p>
          <div className="grid grid-cols-1 gap-1">
            {SUGGESTIONS.map((sug, sIdx) => (
              <button
                key={sIdx}
                onClick={() => handleSend(sug)}
                className="text-left text-xs text-slate-600 hover:text-emerald-700 hover:bg-emerald-50 px-2.5 py-1.5 rounded border border-slate-150 transition-all flex items-center justify-between group cursor-pointer"
              >
                <span>{sug}</span>
                <ArrowRight className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 transition-opacity" />
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Input */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSend(input);
        }}
        className="p-3 bg-white border-t border-slate-200 flex gap-2 items-center"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          disabled={loading}
          placeholder="Ask a question about Bangladesh taxes..."
          className="flex-1 text-xs bg-slate-50 focus:bg-white border border-slate-200 rounded px-2.5 py-1.5 focus:outline-none focus:border-emerald-500 transition-all text-slate-800 font-medium"
        />
        <button
          type="submit"
          disabled={loading || !input.trim()}
          className="bg-emerald-600 text-white p-2 rounded hover:bg-emerald-700 disabled:bg-slate-100 disabled:text-slate-400 transition-all shadow-xs shrink-0 flex items-center justify-center cursor-pointer"
        >
          <Send className="w-3.5 h-3.5" />
        </button>
      </form>
    </div>
  );
}
