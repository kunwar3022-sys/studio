import { CheckCircle2 } from 'lucide-react';
import ChatInterface from '@/components/chat-interface';
import { AppHeader } from '@/components/header';
import { AppFooter } from '@/components/footer';
import { Card, CardContent } from '@/components/ui/card';
import Wave from '@/components/wave';

export default function Home() {
  const features = [
    'Grounded in research: Answers reference original papers.',
    'Fast & focused: Short, clinically relevant replies.',
    'Built for clinicians: Clear language for practical use.',
  ];

  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground">
      <div className="relative w-full bg-[#003049]">
        <AppHeader />
        <main className="container mx-auto px-4 sm:px-6 lg:px-8">
          <section
            id="hero"
            className="relative flex flex-col items-center justify-center text-center py-20 lg:py-32"
          >
            <div className="z-10 w-full max-w-3xl mx-auto">
              <h1 className="text-4xl md:text-5xl font-bold font-headline text-slate-50 tracking-tight">
                Evidence backed clinical answers.
              </h1>
              <p className="mt-4 text-lg text-slate-200 max-w-2xl mx-auto">
                Hey Physis delivers concise, evidence-based answers drawn from peer-reviewed medical research. Ask a question and get focused, sourced responses.
              </p>
              <div className="mt-8">
                <ChatInterface isEnabled={true} />
              </div>
            </div>
            <div className="absolute bottom-0 left-0 w-full h-32 overflow-hidden">
               <Wave />
            </div>
          </section>
        </main>
      </div>
      
      <div className="w-full bg-background py-16 md:py-24">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 space-y-16 md:space-y-24">
          <section id="what-to-expect" className="text-center">
            <h2 className="text-3xl font-bold font-headline">What to expect</h2>
            <p className="mt-4 text-lg text-muted-foreground max-w-3xl mx-auto">
              Ask a clinical question. Hey Physis searches indexed medical literature and returns a concise, sourced answer, complete with references to the original papers.
            </p>
          </section>

          <section id="features">
            <div className="grid md:grid-cols-3 gap-8">
              {features.map((feature, index) => (
                 <Card key={index} className="p-6 bg-card flex flex-col items-center text-center">
                    <CheckCircle2 className="h-8 w-8 text-primary mb-4" />
                    <p className="font-semibold">{feature.split(':')[0]}</p>
                    <p className="text-sm text-muted-foreground">{feature.split(':')[1]}</p>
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
