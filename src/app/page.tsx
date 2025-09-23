import { CheckCircle2 } from 'lucide-react';
import ChatInterface from '@/components/chat-interface';
import { AppHeader } from '@/components/header';
import { AppFooter } from '@/components/footer';
import { Card } from '@/components/ui/card';
import Wave from '@/components/wave';

export default function Home() {
  const features = [
    'Grounded in research: Answers reference original papers.',
    'Fast & focused: Short, clinically relevant replies.',
    'Built for clinicians: Clear language for practical use.',
  ];

  return (
    <div className="flex flex-col min-h-screen bg-[#003049] text-foreground">
      <div className="relative w-full bg-gradient-to-b from-[#003049] to-transparent">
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
              <div className="mt-8">
                <ChatInterface />
              </div>
            </div>
            <div className="absolute bottom-0 left-0 w-full h-32 overflow-hidden">
               <Wave />
            </div>
          </section>
        </main>
      </div>
      
      <div className="w-full bg-background">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <section id="about" className="py-16 md:py-24">
            <div className="grid md:grid-cols-2 gap-12 items-center">
              <div>
                <h2 className="text-3xl font-bold font-headline">About Hey Physis</h2>
                <p className="mt-4 text-lg text-muted-foreground">
                  Hey Physis delivers concise, evidence-based answers drawn from peer-reviewed medical research. Ask a question and get focused, sourced responses distilled from the documents provided.
                </p>
              </div>
              <Card className="p-8">
                 <h3 className="font-bold text-lg mb-4">Features</h3>
                 <ul className="space-y-3">
                  {features.map((feature, index) => (
                    <li key={index} className="flex items-start">
                      <CheckCircle2 className="h-5 w-5 text-primary mr-3 mt-1 flex-shrink-0" />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
              </Card>
            </div>
          </section>

          <section id="what-to-expect" className="py-16 md:py-24 text-center bg-card rounded-lg my-16">
            <div className="max-w-3xl mx-auto">
              <h2 className="text-3xl font-bold font-headline">What to expect</h2>
              <p className="mt-4 text-lg text-muted-foreground">
                Ask a clinical question. Hey Physis searches indexed medical literature and returns a concise, sourced answer.
              </p>
            </div>
          </section>
        </div>
      </div>
      <AppFooter />
    </div>
  );
}
