"use client";

import { useState, useRef, useEffect, FormEvent } from "react";
import { Send, User, Bot, Copy, Check } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import type { Message } from "@/lib/types";
import { askQuestion } from "@/lib/actions";
import AuthModal from "./auth-modal";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { Skeleton } from "./ui/skeleton";

const DEMO_LIMIT = 1;

interface ChatInterfaceProps {
  isEnabled: boolean;
}

export default function ChatInterface({ isEnabled }: ChatInterfaceProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isThinking, setIsThinking] = useState(false);
  const [demoCount, setDemoCount] = useState(0);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  
  // Placeholder for user auth state
  const [user, setUser] = useState(null); 

  const chatContainerRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();

  useEffect(() => {
    chatContainerRef.current?.scrollTo({
      top: chatContainerRef.current.scrollHeight,
      behavior: "smooth",
    });
  }, [messages, isThinking]);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!input.trim() || !isEnabled) return;

    if (!user && demoCount >= DEMO_LIMIT) {
      setIsAuthModalOpen(true);
      return;
    }

    const userMessage: Message = {
      id: Date.now().toString(),
      type: "user",
      text: input,
    };
    setMessages((prev) => [...prev, userMessage]);
    setIsThinking(true);
    setInput("");
    if (!user) {
      setDemoCount((prev) => prev + 1);
    }

    try {
      const result = await askQuestion(input);
      const botMessage: Message = {
        id: (Date.now() + 1).toString(),
        type: "bot",
        text: result.answer,
        sources: result.sources,
      };
      setMessages((prev) => [...prev, botMessage]);
    } catch (error) {
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        type: "bot",
        text: "Sorry, something went wrong. Please try again.",
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsThinking(false);
    }
  };

  const CopyButton = ({ text }: { text: string }) => {
    const [copied, setCopied] = useState(false);
    
    const handleCopy = () => {
      navigator.clipboard.writeText(text);
      setCopied(true);
      toast({ title: "Copied to clipboard!" });
      setTimeout(() => setCopied(false), 2000);
    };

    return (
      <Button variant="ghost" size="icon" onClick={handleCopy} className="h-7 w-7">
        {copied ? <Check className="h-4 w-4 text-primary" /> : <Copy className="h-4 w-4" />}
      </Button>
    );
  };


  return (
    <>
      <Card className="w-full shadow-2xl">
        <CardContent className="p-2 md:p-4">
          <div
            ref={chatContainerRef}
            className="h-96 w-full overflow-y-auto pr-4 space-y-6"
          >
            {messages.length === 0 && !isThinking && (
              <div className="flex h-full items-center justify-center text-muted-foreground">
                <p>{ isEnabled ? "Ask a clinical question to get started." : "Please provide an API key to enable chat." }</p>
              </div>
            )}
            {messages.map((msg, index) => (
              <div
                key={index}
                className={cn("flex items-start gap-4", {
                  "justify-end": msg.type === "user",
                })}
              >
                {msg.type === "bot" && (
                  <Avatar className="h-8 w-8">
                     <AvatarFallback>
                        <Bot />
                     </AvatarFallback>
                  </Avatar>
                )}
                <div
                  className={cn(
                    "max-w-md rounded-lg p-3 text-sm",
                    msg.type === "user"
                      ? "bg-primary text-primary-foreground"
                      : "bg-secondary"
                  )}
                >
                  <p className="whitespace-pre-wrap">{msg.text}</p>
                  {msg.sources && msg.sources.length > 0 && (
                    <div className="mt-4 pt-4 border-t border-border/50">
                      <h4 className="text-xs font-semibold mb-2 text-muted-foreground">SOURCES</h4>
                      <ul className="space-y-2">
                        {msg.sources.map((source, i) => (
                          <li key={i} className="text-xs text-muted-foreground truncate">
                            <a href="#" className="hover:underline">{source}</a>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                  {msg.type === 'bot' && <div className="flex justify-end -mb-2 -mr-2 mt-1">
                    <CopyButton text={String(msg.text)} />
                  </div>}
                </div>
                 {msg.type === "user" && (
                  <Avatar className="h-8 w-8">
                    <AvatarFallback>
                      <User />
                    </AvatarFallback>
                  </Avatar>
                )}
              </div>
            ))}
            {isThinking && (
               <div className="flex items-start gap-4">
                 <Avatar className="h-8 w-8">
                     <AvatarFallback>
                        <Bot />
                     </AvatarFallback>
                  </Avatar>
                  <div className="max-w-md rounded-lg p-3 bg-secondary space-y-2">
                      <Skeleton className="h-4 w-48" />
                      <Skeleton className="h-4 w-32" />
                  </div>
              </div>
            )}
          </div>

          <form onSubmit={handleSubmit} className="mt-4 flex items-center gap-2 border-t pt-4">
            <Input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={isEnabled ? "Ask a clinical question or paste a study excerpt…" : "API key required to chat"}
              className="flex-1 text-base"
              disabled={isThinking || !isEnabled}
            />
            <Button type="submit" size="icon" disabled={isThinking || !input.trim() || !isEnabled}>
              <Send className="h-4 w-4" />
              <span className="sr-only">Send</span>
            </Button>
          </form>
          <p className="text-xs text-muted-foreground mt-2 text-center">
             For informational purposes only not medical advice.
          </p>
        </CardContent>
      </Card>
      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
      />
    </>
  );
}
