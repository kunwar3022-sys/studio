
"use client";

import { useState, useRef, useEffect, FormEvent } from 'react';
import { Send } from 'lucide-react';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';

interface ChatInputProps {
  onSubmit: (input: string) => void;
  isThinking: boolean;
}

export default function ChatInput({ onSubmit, isThinking }: ChatInputProps) {
  const [input, setInput] = useState('');
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      const scrollHeight = textareaRef.current.scrollHeight;
      const maxHeight = 200; // Max height for 5 lines approx
      textareaRef.current.style.height = `${Math.min(scrollHeight, maxHeight)}px`;
    }
  }, [input]);
  
  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!input.trim()) return;
    onSubmit(input);
    setInput('');
  };

  return (
    <div className="rounded-2xl w-full p-2 shadow-lg border" style={{ backgroundColor: '#353231', borderColor: '#462d23' }}>
      <form onSubmit={handleSubmit} className="relative flex items-center">
        <Textarea
          ref={textareaRef}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask a clinical question..."
          className="w-full bg-transparent border-none text-base text-neutral-100 placeholder-neutral-400 focus:ring-0 resize-none overflow-y-auto pr-14 pl-4 py-3 md:text-sm"
          disabled={isThinking}
          rows={1}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              handleSubmit(e as unknown as FormEvent<HTMLFormElement>);
            }
          }}
        />
        <Button
          type="submit"
          size="icon"
          disabled={isThinking || !input.trim()}
          className="absolute bottom-2 right-2 bg-primary hover:bg-primary/90 text-primary-foreground rounded-full h-10 w-10"
        >
          <Send className="h-5 w-5" />
          <span className="sr-only">Send</span>
        </Button>
      </form>
    </div>
  );
}
