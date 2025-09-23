"use client";

import { useState } from 'react';
import { Button } from './ui/button';
import { Logo } from './icons';
import AuthModal from './auth-modal';

export function AppHeader() {
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);

  const handleSignIn = () => {
    setIsAuthModalOpen(true);
  };

  return (
    <>
      <header className="absolute top-0 left-0 right-0 z-20">
        <nav className="container mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center">
            <Logo className="text-xl text-slate-50" />
            <Button variant="ghost" onClick={handleSignIn} className="text-slate-50 hover:bg-white/10 hover:text-white">
              Sign In
            </Button>
          </div>
        </nav>
      </header>
      <AuthModal isOpen={isAuthModalOpen} onClose={() => setIsAuthModalOpen(false)} />
    </>
  );
}
