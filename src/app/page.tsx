
'use client';

import { useState, FormEvent, useEffect, useRef } from 'react';
import type { User } from '@supabase/supabase-js';
import { Zap, FileText, Stethoscope, User as UserIcon, Loader2, ArrowLeft } from 'lucide-react';
import ChatInput from '@/components/chat-interface';
import { AppHeader } from '@/components/header';
import { AppFooter } from '@/components/footer';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import type { Message } from '@/lib/types';
import { askQuestion } from '@/lib/actions';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import AuthModal from '@/components/auth-modal';
import { createClient } from '@/lib/supabase/client';
import { Button } from '@/components/ui/button';

export default function Home() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isThinking, setIsThinking] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const supabase = createClient();
  const chatContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const getSession = async () => {
      const { data } = await supabase.auth.getSession();
      setUser(data.session?.user ?? null);
      setLoading(false);
    };
    getSession();

    const { data: authListener } = supabase.auth.onAuthStateChange(
      (event, session) => {
        setUser(session?.user ?? null);
        if (session?.user) {
          setIsAuthModalOpen(false);
        }
        setLoading(false);
      }
    );

    return () => {
      authListener.subscription.unsubscribe();
    };
  }, [supabase.auth]);
  
  useEffect(() => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
    }
  }, [messages, isThinking]);

  const features = [
    {
      title: 'Grounded in research',
      description: 'Answers reference original papers.',
      icon: <FileText className="h-8 w-8 text-slate-100" />,
    },
    {
      title: 'Fast & focused',
      description: 'Short, clinically relevant replies.',
      icon: <Zap className="h-8 w-8 text-slate-100" />,
    },
    {
      title: 'Built for clinicians',
      description: 'Clear language for practical use.',
      icon: <Stethoscope className="h-8 w-8 text-slate-100" />,
    },
  ];

  const handleSubmit = async (input: string) => {
    if (!input.trim() || loading) return;

    if (!user) {
      setIsAuthModalOpen(true);
      return;
    }

    const userMessage: Message = { id: Date.now().toString(), type: 'user', text: input };
    setMessages((prev) => [...prev, userMessage]);
    setIsThinking(true);

    try {
      const result = await askQuestion(input);
      const botMessage: Message = {
        id: (Date.now() + 1).toString(),
        type: 'bot',
        text: result.answer,
        sources: result.sources,
      };
      setMessages((prev) => [...prev, botMessage]);
    } catch (error) {
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        type: 'bot',
        text: 'Sorry, I encountered an error. Please try again.',
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsThinking(false);
    }
  };
  
  const handleGoBack = () => {
    setMessages([]);
  };

  const renderFormattedText = (text: string) => {
    const parts = text.split('**');
    return parts.map((part, index) =>
      index % 2 === 1 ? <strong key={index}>{part}</strong> : part
    );
  };

  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground">
      <AppHeader />
      
      {messages.length === 0 ? (
        <>
          <div className="relative w-full" style={{ backgroundColor: '#462d23' }}>
            <main className="container mx-auto px-4 sm:px-6 lg:px-8">
              <section
                id="hero"
                className="relative flex flex-col items-center justify-center text-center py-20 md:py-32"
              >
                <div className="z-10 w-full max-w-3xl mx-auto">
                  <h1 className="text-4xl md:text-5xl font-bold font-headline text-slate-50 tracking-tight">
                    Evidence backed clinical answers.
                  </h1>
                  <p className="mt-6 text-lg text-slate-200 max-w-2xl mx-auto">
                    Get evidence-based clinical answers drawn from peer-reviewed medical journals and research papers.
                  </p>
                  <div className="mt-10 w-full">
                    <ChatInput onSubmit={handleSubmit} isThinking={isThinking} />
                  </div>
                </div>
              </section>
            </main>
          </div>
          
          <div className="w-full text-slate-200 py-16 md:py-24" style={{ backgroundColor: '#462d23' }}>
            <div className="container mx-auto px-4 sm:px-6 lg:px-8 space-y-16 md:space-y-24">
              <section id="what-to-expect" className="text-center">
                <h2 className="text-3xl font-bold font-headline text-slate-50">What to expect</h2>
                <p className="mt-4 text-lg text-slate-300 max-w-3xl mx-auto">
                  Ask a clinical question. Hey Physis searches indexed medical literature and returns a concise, sourced answer, complete with references to the original papers.
                </p>
              </section>

              <section id="features">
                <div className="grid md:grid-cols-3 gap-8">
                  {features.map((feature, index) => (
                    <Card
                      key={index}
                      className="border-slate-700 hover:shadow-2xl hover:-translate-y-2 transition-all duration-300 text-center"
                      style={{ backgroundColor: '#353231' }}
                    >
                      <CardHeader className="items-center">
                        <div className="p-4 bg-slate-700/50 rounded-lg mb-4">
                          {feature.icon}
                        </div>
                        <CardTitle className="text-slate-100 text-lg font-bold">{feature.title}</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <p className="text-sm text-slate-300">{feature.description}</p>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </section>
            </div>
          </div>
          <AppFooter />
        </>
      ) : (
        <div className="flex flex-col flex-1" style={{backgroundColor: '#462d23'}}>
           <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-3xl py-4">
            <Button variant="ghost" onClick={handleGoBack} className="mb-4 text-slate-200 hover:bg-slate-800 hover:text-white">
              <ArrowLeft className="mr-2 h-4 w-4" /> Back to Home
            </Button>
          </div>
          <div ref={chatContainerRef} className="flex-1 overflow-y-auto px-4">
            <div className="container mx-auto sm:px-6 lg:px-8 max-w-3xl space-y-8 pb-4">
              {messages.map((message) => (
                <div
                  key={message.id}
                  className={`flex items-start gap-4 ${
                    message.type === 'user' ? 'justify-end' : 'justify-start'
                  }`}
                >
                  {message.type === 'bot' && (
                    <div className="flex-shrink-0 h-10 w-10 rounded-full bg-slate-700/50 flex items-center justify-center">
                      <span className="text-sm font-bold text-slate-100">HPY</span>
                    </div>
                  )}
                  <div
                    className={`p-4 rounded-xl max-w-lg shadow-md border border-slate-700`}
                    style={{
                      backgroundColor: '#353231'
                    }}
                  >
                    <p className="text-sm whitespace-pre-wrap text-slate-200">
                      {renderFormattedText(message.text)}
                    </p>
                    {message.sources && message.sources.length > 0 && (
                      <div className="mt-4 text-xs">
                        <Accordion type="single" collapsible>
                          <AccordionItem value="item-1" className="border-slate-700">
                            <AccordionTrigger className="font-bold text-xs hover:no-underline text-slate-300">
                              Show Sources
                            </AccordionTrigger>
                            <AccordionContent>
                              <ul className="list-disc list-inside space-y-1 text-slate-400 pt-2">
                                {message.sources.map((source, i) => (
                                  <li key={i}>{source}</li>
                                ))}
                              </ul>
                            </AccordionContent>
                          </AccordionItem>
                        </Accordion>
                      </div>
                    )}
                  </div>
                  {message.type === 'user' && (
                    <div className="flex-shrink-0 h-10 w-10 rounded-full bg-slate-700/50 flex items-center justify-center">
                      <UserIcon className="h-5 w-5 text-slate-300" />
                    </div>
                  )}
                </div>
              ))}
              {isThinking && (
                <div className="flex items-start gap-4 justify-start">
                  <div className="flex-shrink-0 h-10 w-10 rounded-full bg-slate-700/50 flex items-center justify-center">
                    <Loader2 className="h-5 w-5 animate-spin text-slate-300" />
                  </div>
                  <div className="p-4 rounded-xl bg-slate-800 border-slate-700 flex items-center space-x-3">
                    <span className="text-sm text-slate-400">Thinking...</span>
                  </div>
                </div>
              )}
            </div>
          </div>
          <div className="sticky bottom-0 left-0 right-0 w-full" style={{ backgroundColor: '#462d23' }}>
            <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-3xl py-4">
              <ChatInput onSubmit={handleSubmit} isThinking={isThinking} />
            </div>
          </div>
        </div>
      )}
       <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        defaultTab="signin"
      />
    </div>
  );
}
