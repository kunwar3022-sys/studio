
'use client';

import { useState, FormEvent } from 'react';
import { Zap, FileText, Stethoscope, User, Loader2 } from 'lucide-react';
import ChatInput from '@/components/chat-interface';
import { AppHeader } from '@/components/header';
import { AppFooter } from '@/components/footer';
import Wave from '@/components/wave';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import type { Message } from '@/lib/types';
import { askQuestion } from '@/lib/actions';

export default function Home() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isThinking, setIsThinking] = useState(false);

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
    if (!input.trim()) return;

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

  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground">
      <div className="relative w-full bg-[#003049]">
        <AppHeader />
        <main className="container mx-auto px-4 sm:px-6 lg:px-8">
          <section
            id="hero"
            className="relative flex flex-col items-center justify-center text-center py-24 lg:py-40"
          >
            <div className="z-10 w-full max-w-3xl mx-auto">
              <h1 className="text-4xl md:text-5xl font-bold font-headline text-slate-50 tracking-tight">
                Evidence backed clinical answers.
              </h1>
              <p className="mt-6 text-lg text-slate-200 max-w-2xl mx-auto">
                Hey Physis delivers concise, evidence-based answers drawn from peer-reviewed medical research. Ask a question and get focused, sourced responses.
              </p>
              <div className="mt-12 w-full">
                <ChatInput onSubmit={handleSubmit} isThinking={isThinking} />
              </div>
            </div>
            <div className="absolute bottom-0 left-0 w-full h-32 overflow-hidden">
               <Wave />
            </div>
          </section>
        </main>
      </div>
      
      {messages.length > 0 && (
        <div className="w-full bg-black text-white py-12">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-3xl">
            <div className="space-y-6">
              {messages.map((message) => (
                <div
                  key={message.id}
                  className={`flex items-start gap-3 ${
                    message.type === 'user' ? 'justify-end' : 'justify-start'
                  }`}
                >
                  {message.type === 'bot' && (
                    <div className="flex-shrink-0 h-10 w-10 rounded-full bg-primary/20 flex items-center justify-center">
                      <span className="text-sm font-bold text-primary">HPY</span>
                    </div>
                  )}
                  <div
                    className={`p-4 rounded-xl max-w-lg shadow-md ${
                      message.type === 'user'
                        ? 'bg-primary text-primary-foreground'
                        : 'bg-slate-800 text-slate-200'
                    }`}
                  >
                    <p className="text-sm whitespace-pre-wrap">{message.text}</p>
                    {message.sources && message.sources.length > 0 && (
                      <div className="mt-4 border-t border-slate-700 pt-2 text-xs">
                        <h4 className="font-bold mb-2 text-slate-300">Sources:</h4>
                        <ul className="list-disc list-inside space-y-1 text-slate-400">
                          {message.sources.map((source, i) => (
                            <li key={i}>{source}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                  {message.type === 'user' && (
                    <div className="flex-shrink-0 h-10 w-10 rounded-full bg-slate-700 flex items-center justify-center">
                      <User className="h-5 w-5 text-slate-300" />
                    </div>
                  )}
                </div>
              ))}
              {isThinking && (
                <div className="flex items-start gap-3 justify-start">
                  <div className="flex-shrink-0 h-10 w-10 rounded-full bg-primary/20 flex items-center justify-center">
                    <Loader2 className="h-5 w-5 animate-spin text-primary" />
                  </div>
                  <div className="p-4 rounded-xl bg-slate-800 text-slate-200 flex items-center space-x-3">
                    <span className="text-sm text-slate-400">Thinking...</span>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      <div className="w-full bg-slate-900 text-slate-200 py-16 md:py-24">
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
                  className="bg-slate-800 border-slate-700 hover:bg-slate-700 hover:shadow-2xl hover:-translate-y-2 transition-all duration-300 text-center"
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
    </div>
  );
}
