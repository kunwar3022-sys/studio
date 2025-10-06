
'use client';

import { useState, FormEvent, useEffect, useRef, useCallback } from 'react';
import type { User } from '@supabase/supabase-js';
import { Zap, FileText, Stethoscope, Loader2, ArrowLeft, MessageSquare } from 'lucide-react';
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
import { Sidebar, SidebarContent, SidebarGroup, SidebarInset, SidebarMenu, SidebarMenuItem, SidebarMenuButton } from '@/components/ui/sidebar';
import { cn } from '@/lib/utils';

type Conversation = {
  id: string;
  question: string;
  answer: string;
  created_at: string;
  sources: string[];
}

export default function Home() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isThinking, setIsThinking] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeConversationId, setActiveConversationId] = useState<string | null>(null);
  
  const supabase = createClient();
  const chatContainerRef = useRef<HTMLDivElement>(null);

  const fetchConversations = useCallback(async (userId: string) => {
    const { data, error } = await supabase
      .from('chats')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching conversations:', error);
    } else {
      setConversations(data as Conversation[]);
    }
  }, [supabase]);

  useEffect(() => {
    const getSession = async () => {
      const { data } = await supabase.auth.getSession();
      const currentUser = data.session?.user ?? null;
      setUser(currentUser);
      if (currentUser) {
        fetchConversations(currentUser.id);
      }
      setLoading(false);
    };
    getSession();

    const { data: authListener } = supabase.auth.onAuthStateChange(
      (event, session) => {
        const currentUser = session?.user ?? null;
        setUser(currentUser);
        if (event === 'SIGNED_IN') {
          setIsAuthModalOpen(false);
          if (currentUser) {
            fetchConversations(currentUser.id);
          }
        }
        if (event === 'SIGNED_OUT') {
          setConversations([]);
          setMessages([]);
          setActiveConversationId(null);
        }
        setLoading(false);
      }
    );

    return () => {
      authListener.subscription.unsubscribe();
    };
  }, [supabase.auth, fetchConversations]);
  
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
  
  const handleNewChat = () => {
    setMessages([]);
    setActiveConversationId(null);
  }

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
      if (user) {
        fetchConversations(user.id); // Refresh history
      }
      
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
    setActiveConversationId(null);
  };

  const loadConversation = (conversation: Conversation) => {
    setActiveConversationId(conversation.id);
    setMessages([
      { id: 'user-' + conversation.id, type: 'user', text: conversation.question },
      { id: 'bot-' + conversation.id, type: 'bot', text: conversation.answer, sources: conversation.sources },
    ]);
  }

  const renderFormattedText = (text: string) => {
    const parts = text.split('**');
    return parts.map((part, index) =>
      index % 2 === 1 ? <strong key={index}>{part}</strong> : part
    );
  };

  if (!user) {
    return (
      <div className="flex flex-col flex-1 min-h-screen">
        <AppHeader />
        <div className="relative w-full bg-background flex-1 flex flex-col">
          <main className="container mx-auto px-4 sm:px-6 lg:px-8 flex-1 flex flex-col">
            <section
              id="hero"
              className="relative flex flex-col items-center justify-center text-center py-20 md:py-32"
            >
              <div className="z-10 w-full max-w-4xl mx-auto">
                <h1 className="text-4xl md:text-6xl font-bold font-serif text-slate-50 tracking-tight">
                  HeyPhysis
                </h1>
                <p className="mt-6 text-lg text-slate-200 max-w-2xl mx-auto">
                  Get evidence-based clinical answers drawn from peer-reviewed medical journals and research papers.
                </p>
                <div className="mt-10 w-full">
                  <ChatInput onSubmit={handleSubmit} isThinking={isThinking} />
                </div>
              </div>
            </section>
            
            <div className="w-full text-slate-200 py-16 md:py-24 bg-background">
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
                        className="bg-card text-card-foreground border-border hover:shadow-2xl hover:-translate-y-2 transition-all duration-300 text-center"
                      >
                        <CardHeader className="items-center">
                          <div className="p-4 bg-muted rounded-lg mb-4">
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
          </main>
          <AppFooter />
        </div>
        <AuthModal
          isOpen={isAuthModalOpen}
          onClose={() => setIsAuthModalOpen(false)}
          defaultTab="signin"
        />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-background text-foreground">
       <Sidebar>
        <SidebarContent className="p-0">
          <SidebarGroup className="p-2">
            <Button variant="outline" className="w-full" onClick={handleNewChat}>New Chat</Button>
          </SidebarGroup>
          <SidebarGroup className="p-2 pt-0">
            <p className="text-xs text-muted-foreground font-semibold mb-2 px-2">Recent</p>
            <SidebarMenu>
              {conversations.map((convo) => (
                <SidebarMenuItem key={convo.id}>
                  <SidebarMenuButton
                    isActive={activeConversationId === convo.id}
                    onClick={() => loadConversation(convo)}
                    className="truncate"
                    tooltip={convo.question}
                  >
                    <MessageSquare />
                    <span>{convo.question}</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroup>
        </SidebarContent>
      </Sidebar>
      <SidebarInset className="max-h-screen flex-1 flex flex-col">
        <AppHeader />
        
        {messages.length === 0 ? (
          <>
            <div className="relative w-full bg-background flex-1 flex flex-col">
              <main className="container mx-auto px-4 sm:px-6 lg:px-8 flex-1 flex flex-col">
                <section
                  id="hero"
                  className="relative flex flex-col items-center justify-center text-center py-20 md:py-32"
                >
                  <div className="z-10 w-full max-w-4xl mx-auto">
                    <h1 className="text-4xl md:text-6xl font-bold font-serif text-slate-50 tracking-tight">
                      HeyPhysis
                    </h1>
                    <p className="mt-6 text-lg text-slate-200 max-w-2xl mx-auto">
                      Get evidence-based clinical answers drawn from peer-reviewed medical journals and research papers.
                    </p>
                    <div className="mt-10 w-full">
                      <ChatInput onSubmit={handleSubmit} isThinking={isThinking} />
                    </div>
                  </div>
                </section>
                
                <div className="w-full text-slate-200 py-16 md:py-24 bg-background">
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
                            className="bg-card text-card-foreground border-border hover:shadow-2xl hover:-translate-y-2 transition-all duration-300 text-center"
                          >
                            <CardHeader className="items-center">
                              <div className="p-4 bg-muted rounded-lg mb-4">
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
              </main>
              <AppFooter />
            </div>
          </>
        ) : (
          <div className="flex flex-col flex-1 bg-background overflow-hidden">
             <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-3xl py-4">
              <Button variant="ghost" onClick={handleGoBack} className="mb-4 text-slate-200 hover:bg-slate-800 hover:text-white">
                <ArrowLeft className="mr-2 h-4 w-4" /> Back to Home
              </Button>
            </div>
            <div ref={chatContainerRef} className="flex-1 overflow-y-auto px-4 sm:px-6 lg:px-8 py-1">
              <div className="max-w-3xl mx-auto pb-4">
                {messages.map((message) => (
                  <div
                    key={message.id}
                    className={cn(
                      'flex items-start gap-0 mb-2',
                      message.type === 'user' ? 'justify-end' : 'justify-start'
                    )}
                  >
                    <div className="max-w-[90%]">
                        <div className="p-4 rounded-lg bg-card text-card-foreground">
                          <p className="text-sm whitespace-pre-wrap text-slate-200">
                              {renderFormattedText(message.text)}
                          </p>
                        </div>
                        {message.type === 'bot' && message.sources && message.sources.length > 0 && (
                          <div className="text-xs">
                            <Accordion type="single" collapsible>
                              <AccordionItem value="item-1" className="border-border">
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
                  </div>
                ))}
                {isThinking && (
                  <div className="flex items-start gap-4 mt-6">
                    <div className="p-4 rounded-lg flex items-center space-x-3 bg-card">
                      <Loader2 className="h-5 w-5 animate-spin text-slate-300" />
                      <span className="text-sm text-slate-400">Thinking...</span>
                    </div>
                  </div>
                )}
              </div>
            </div>
            <div className="sticky bottom-0 left-0 right-0 w-full bg-background">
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
      </SidebarInset>
    </div>
  );
}
