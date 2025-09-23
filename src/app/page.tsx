import { CheckCircle2 } from 'lucide-react';
import ChatInterface from '@/components/chat-interface';
import { AppHeader } from '@/components/header';
import { AppFooter } from '@/components/footer';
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
                <ChatInterface />
              </div>
            </div>
            <div className="absolute bottom-0 left-0 w-full h-32 overflow-hidden">
               <Wave />
            </div>
          </section>
        </main>
      </div>
      
      <div className="w-full bg-[#003049] text-slate-200 py-16 md:py-24">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 space-y-16 md:space-y-24">
          <section id="what-to-expect" className="text-center">
            <h2 className="text-3xl font-bold font-headline text-slate-50">What to expect</h2>
            <p className="mt-4 text-lg text-slate-300 max-w-3xl mx-auto">
              Ask a clinical question. Hey Physis searches indexed medical literature and returns a concise, sourced answer, complete with references to the original papers.
            </p>
          </section>

          <section id="features">
            <div className="grid md:grid-cols-3 gap-8 text-center">
              {features.map((feature, index) => (
                 <div key={index} className="flex flex-col items-center">
                    <CheckCircle2 className="h-8 w-8 text-primary mb-4" />
                    <p className="font-semibold text-slate-100">{feature.split(':')[0]}</p>
                    <p className="text-sm text-slate-300">{feature.split(':')[1]}</p>
                 </div>
              ))}
            </div>
          </section>
        </div>
      </div>
      <AppFooter />
    </div>
  );
}
