"use client";

import { useState, useEffect } from 'react';
import type { User } from '@supabase/supabase-js';
import { Button } from './ui/button';
import { Logo } from './icons';
import AuthModal from './auth-modal';
import { createClient } from '@/lib/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { LogOut } from 'lucide-react';

export function AppHeader() {
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authModalTab, setAuthModalTab] = useState<'signin' | 'signup'>('signin');
  const [user, setUser] = useState<User | null>(null);
  const supabase = createClient();
  const { toast } = useToast();

  useEffect(() => {
    const getUser = async () => {
      const { data } = await supabase.auth.getUser();
      setUser(data.user);
    };
    getUser();
  }, [supabase.auth]);


  const openAuthModal = (tab: 'signin' | 'signup') => {
    setAuthModalTab(tab);
    setIsAuthModalOpen(true);
  };

  const handleSignOut = async () => {
    const { error } = await supabase.auth.signOut();
    if (error) {
      toast({
        title: "Sign-out Error",
        description: error.message,
        variant: "destructive",
      });
    } else {
      toast({
        title: "Success",
        description: "You have been signed out.",
      });
      setUser(null);
      window.location.reload();
    }
  };

  return (
    <>
      <header className="absolute top-0 left-0 right-0 z-20">
        <nav className="container mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center">
            <Logo className="text-xl text-slate-50" />
            {user ? (
              <div className="flex items-center space-x-4">
                <span className="text-sm text-slate-200 hidden sm:inline">Welcome, {user.email}</span>
                <Button variant="ghost" onClick={handleSignOut} className="text-slate-50 hover:bg-white/10 hover:text-white">
                  <LogOut className="mr-2 h-4 w-4" /> Sign Out
                </Button>
              </div>
            ) : (
              <div className="space-x-2">
                <Button variant="ghost" onClick={() => openAuthModal('signin')} className="text-slate-50 hover:bg-white/10 hover:text-white">
                  Sign In
                </Button>
                <Button onClick={() => openAuthModal('signup')} className="bg-white/10 text-white hover:bg-white/20">
                  Get Started
                </Button>
              </div>
            )}
          </div>
        </nav>
      </header>
      <AuthModal 
        isOpen={isAuthModalOpen} 
        onClose={() => setIsAuthModalOpen(false)}
        defaultTab={authModalTab}
      />
    </>
  );
}