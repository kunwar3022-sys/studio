"use client";

import { useState, useRef, useEffect, FormEvent } from "react";
import { Send } from "lucide-react";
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
      <form onSubmit={handleSubmit} className="relative">
        <Textarea
          ref={textareaRef}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={isEnabled ? "Ask a clinical question..." : "Chat is disabled"}
          className="w-full bg-transparent border-none text-base text-white placeholder-gray-400 focus:ring-0 resize-none overflow-hidden pr-12"
          disabled={isThinking || !isEnabled}
          rows={1}
        />
        <Button
          type="submit"
          size="icon"
          disabled={isThinking || !input.trim() || !isEnabled}
          className="absolute bottom-1 right-1 bg-primary hover:bg-primary/90 text-white rounded-full h-8 w-8"
        >
          <Send className="h-4 w-4" />
          <span className="sr-only">Send</span>
        </Button>
      </form>
    </div>
  );
}
