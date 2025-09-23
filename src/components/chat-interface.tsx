"use client";

import { useState, useRef, useEffect, FormEvent } from "react";
import { Send, Paperclip, Sparkles } from "lucide-react";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";

interface ChatInterfaceProps {
  isEnabled: boolean;
}

export default function ChatInterface({ isEnabled }: ChatInterfaceProps) {
  const [input, setInput] = useState("");
  const [isThinking, setIsThinking] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`;
    }
  }, [input]);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!input.trim() || !isEnabled) return;
  };

  return (
    <div className="bg-[#212121] rounded-2xl w-full p-4 shadow-2xl border border-white/10">
      <form onSubmit={handleSubmit} className="flex flex-col">
        <Textarea
          ref={textareaRef}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={isEnabled ? "Ask a clinical question or paste a study excerpt…" : "API key required to chat"}
          className="flex-1 bg-transparent border-none text-base text-white placeholder-gray-400 focus:ring-0 resize-none overflow-hidden"
          disabled={isThinking || !isEnabled}
          rows={1}
        />
        <div className="flex justify-between items-center mt-2">
          <div className="flex gap-2">
            <Button variant="ghost" size="icon" className="text-gray-400 hover:text-white">
              <Paperclip className="h-5 w-5" />
            </Button>
            <Button variant="ghost" size="icon" className="text-gray-400 hover:text-white">
              <Sparkles className="h-5 w-5" />
            </Button>
          </div>
          <Button type="submit" size="icon" disabled={isThinking || !input.trim() || !isEnabled} className="bg-primary hover:bg-primary/90 text-white rounded-full">
            <Send className="h-4 w-4" />
            <span className="sr-only">Send</span>
          </Button>
        </div>
      </form>
    </div>
  );
}
