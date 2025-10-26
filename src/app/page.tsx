'use client';

import { useState, FormEvent, useEffect, useRef, useCallback } from 'react';
import type { User } from '@supabase/supabase-js';
import { Zap, FileText, Stethoscope, Loader2, ArrowLeft, MessageSquare, Trash2 } from 'lucide-react';
import ChatInput from '@/components/chat-interface';
import { AppHeader } from '@/components/header';
import { AppFooter } from '@/components/footer';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import type { Message } from '@/lib/types';
import { askQuestion, deleteChat } from '@/lib/actions';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import AuthModal from '@/components/auth-modal';
import { createClient } from '@/lib/supabase/client';
import { Button } from '@/components/ui/button';
import { Sidebar, SidebarContent, SidebarGroup, SidebarInset, SidebarMenu, SidebarMenuItem, SidebarMenuButton, SidebarMenuAction } from '@/components/ui/sidebar';
import { cn } from '@/lib/utils';
import { SidebarProvider } from '@/components/ui/sidebar';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { useToast } from '@/hooks/use-toast';


type Chat = {
  id: string;
  user_id: string;
  question: string;
  answer: string;
  sources: string[];
  created_at: string;
  chat_id: string | null;
  title: string | null;
}

export default function Home() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isThinking, setIsThinking] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [chats, setChats] = useState<Chat[]>([]);
  const [activeChatId, setActiveChatId] = useState<string | null>(null);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [chatToDelete, setChatToDelete] = useState<string | null>(null);

  const { toast } = useToast();
  
  const supabase = createClient();
  const chatContainerRef = useRef<HTMLDivElement>(null);

  const fetchChats = useCallback(async (userId: string) => {
    const { data, error } = await supabase
      .from('chats')
      .select('*')
      .eq('user_id', userId)
      .not('title', 'is', null) // Only fetch the first message of each chat
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching chats:', error);
    } else {
      setChats(data as Chat[]);
    }
  }, [supabase]);

  useEffect(() => {
    const getSession = async () => {
      const { data } = await supabase.auth.getSession();
      const currentUser = data.session?.user ?? null;
      setUser(currentUser);
      if (currentUser) {
        fetchChats(currentUser.id);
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
            fetchChats(currentUser.id);
          }
        }
        if (event === 'SIGNED_OUT') {
          setChats([]);
          setMessages([]);
          setActiveChatId(null);
        }
        setLoading(false);
      }
    );

    return () => {
      authListener.subscription.unsubscribe();
    };
  }, [supabase.auth, fetchChats]);
  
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
    setActiveChatId(null);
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
      const result = await askQuestion(input, activeChatId);
      const botMessage: Message = {
        id: (Date.now() + 1).toString(),
        type: 'bot',
        text: result.answer,
        sources: result.sources,
      };
      setMessages((prev) => [...prev, botMessage]);
      if (!activeChatId) {
        setActiveChatId(result.chatId);
      }
      
      if (user) {
        // If it's a new chat, refresh the history to show the new title
        if (!activeChatId) {
          fetchChats(user.id); 
        }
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
    setActiveChatId(null);
  };

  const loadChat = async (chat: Chat) => {
    if (!chat.chat_id) return;
    setActiveChatId(chat.chat_id);
    
    const { data, error } = await supabase
      .from('chats')
      .select('*')
      .eq('chat_id', chat.chat_id)
      .order('created_at', { ascending: true });

    if (error) {
      console.error('Error loading chat history:', error);
      return;
    }
    
    const loadedMessages: Message[] = data.flatMap(chatItem => [
      { id: 'user-' + chatItem.id, type: 'user', text: chatItem.question },
      { id: 'bot-' + chatItem.id, type: 'bot', text: chatItem.answer, sources: chatItem.sources },
    ]);
    setMessages(loadedMessages);
  }

  const confirmDeleteChat = (chatId: string | null) => {
    if (!chatId) return;
    setChatToDelete(chatId);
    setIsDeleteDialogOpen(true);
  };

  const handleDeleteChat = async () => {
    if (!chatToDelete) return;

    const { success, error } = await deleteChat(chatToDelete);

    if (error) {
      toast({
        title: 'Error deleting chat',
        description: error,
        variant: 'destructive',
      });
    } else if (success) {
      toast({
        title: 'Chat Deleted',
        description: 'The conversation has been removed.',
      });
      setChats(chats.filter((chat) => chat.chat_id !== chatToDelete));
      if (activeChatId === chatToDelete) {
        setMessages([]);
        setActiveChatId(null);
      }
    }

    setIsDeleteDialogOpen(false);
    setChatToDelete(null);
  };

  const renderFormattedText = (text: string) => {
    const parts = text.split('**');
    return parts.map((part, index) =>
      index % 2 === 1 ? <strong key={index}>{part}</strong> : part
    );
  };

  if (loading) {
     return (
      <div className="flex flex-col flex-1 items-center justify-center">
        <Loader2 className="h-12 w-12 animate-spin text-slate-400" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex flex-col flex-1">
        <AppHeader />
        <main className="flex-1 flex flex-col">
          <section
            id="hero"
            className="relative flex flex-col items-center justify-center text-center py-20 md:py-32 flex-1"
          >
            <div className="z-10 w-full max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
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
        <AuthModal
          isOpen={isAuthModalOpen}
          onClose={() => setIsAuthModalOpen(false)}
          defaultTab="signin"
        />
      </div>
    );
  }

  return (
    <SidebarProvider>
      <Sidebar>
        <SidebarContent className="p-0 flex flex-col">
          <SidebarGroup className="p-2">
            <Button variant="outline" className="w-full" onClick={handleNewChat}>New Chat</Button>
          </SidebarGroup>
          <SidebarGroup className="p-2 pt-0 flex-1 overflow-y-auto">
            <p className="text-xs text-muted-foreground font-semibold mb-2 px-2">Chat History</p>
            <SidebarMenu>
              {chats.map((chat) => (
                <SidebarMenuItem key={chat.id}>
                  <SidebarMenuButton
                    isActive={activeChatId === chat.chat_id}
                    onClick={() => loadChat(chat)}
                    className="truncate"
                    tooltip={chat.title || chat.question}
                  >
                    <MessageSquare />
                    <span>{chat.title || chat.question}</span>
                  </SidebarMenuButton>
                   <SidebarMenuAction
                    onClick={(e) => {
                      e.stopPropagation();
                      confirmDeleteChat(chat.chat_id);
                    }}
                    showOnHover
                    tooltip="Delete chat"
                  >
                    <Trash2 />
                  </SidebarMenuAction>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroup>
        </SidebarContent>
      </Sidebar>
      <SidebarInset>
        <div className="flex flex-col h-screen">
          <AppHeader />
          {messages.length === 0 ? (
            <main className="flex-1 flex flex-col items-center justify-center text-center p-4">
              <div className="w-full max-w-4xl mx-auto">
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
            </main>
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
        </div>
      </SidebarInset>
      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        defaultTab="signin"
      />
      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete this chat history. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteChat}>Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </SidebarProvider>
  );
}
