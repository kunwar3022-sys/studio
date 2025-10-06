
"use client";

import { useState, useEffect } from 'react';
import type { User } from '@supabase/supabase-js';
import { Button } from './ui/button';
import { Logo } from './icons';
import AuthModal from './auth-modal';
import { createClient } from '@/lib/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { LogIn, LogOut, UserPlus } from 'lucide-react';
import { SidebarTrigger } from './ui/sidebar';

export function AppHeader() {
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authModalTab, setAuthModalTab] = useState<'signin' | 'signup'>('signin');
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const supabase = createClient();
  const { toast } = useToast();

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
        setLoading(false);
      }
    );

    return () => {
      authListener.subscription.unsubscribe();
    };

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
    }
  };

  const renderAuthButtons = () => {
    if (loading) {
      return <div className="h-10 w-[205px]"></div>; // Placeholder to prevent layout shift
    }

    if (user) {
      return (
        <div className="flex items-center space-x-2 sm:space-x-4">
          <span className="text-sm text-slate-300 hidden sm:inline">{user.email}</span>
          <Button variant="ghost" onClick={handleSignOut} className="text-slate-200 hover:text-white hover:bg-slate-700">
            <LogOut className="h-4 w-4 sm:mr-2" />
            <span className="hidden sm:inline">Sign Out</span>
          </Button>
        </div>
      );
    }

    return (
      <div className="space-x-2">
        <Button variant="ghost" onClick={() => openAuthModal('signin')} className="text-slate-200 hover:text-white hover:bg-slate-700">
          <LogIn className="h-4 w-4 sm:mr-2" />
          <span className="hidden sm:inline">Sign In</span>
        </Button>
        <Button onClick={() => openAuthModal('signup')} className="bg-primary text-primary-foreground hover:bg-primary/90">
          <UserPlus className="h-4 w-4 sm:mr-2" />
          <span className="hidden sm:inline">Get Started</span>
        </Button>
      </div>
    );
  }

  return (
    <>
      <header className="z-20 w-full bg-background">
        <nav className="container mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-4">
              {user && <SidebarTrigger />}
              <Logo className="text-xl text-slate-50 h-8" />
            </div>
            {renderAuthButtons()}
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
