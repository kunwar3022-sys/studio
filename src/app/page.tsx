import { Zap, FileText, Stethoscope } from 'lucide-react';
import ChatInterface from '@/components/chat-interface';
import { AppHeader } from '@/components/header';
import { AppFooter } from '@/components/footer';
import Wave from '@/components/wave';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function Home() {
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
                <ChatInterface />
              </div>
            </div>
            <div className="absolute bottom-0 left-0 w-full h-32 overflow-hidden">
               <Wave />
            </div>
          </section>
        </main>
      </div>
      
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
