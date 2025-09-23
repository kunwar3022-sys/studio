"use client";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { LogIn } from "lucide-react";

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
}

// Placeholder for Supabase sign-in logic
async function handleSignIn() {
  // const supabase = createClient(); // from '@lib/supabase/client'
  // const { error } = await supabase.auth.signInWithOAuth({
  //   provider: 'google', // or 'email', etc.
  //   options: {
  //     redirectTo: `${location.origin}/auth/callback`,
  //   },
  // });
  // if (error) console.log('Sign in error:', error.message);
  alert("Placeholder for Sign-In functionality.");
}

export default function AuthModal({ isOpen, onClose }: AuthModalProps) {
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle className="font-headline text-2xl">Create an account to continue</DialogTitle>
          <DialogDescription>
            Sign in to save your chat history and ask unlimited questions.
          </DialogDescription>
        </DialogHeader>
        <div className="py-4">
          <Button
            className="w-full"
            onClick={handleSignIn}
          >
            <LogIn className="mr-2 h-4 w-4" /> Sign In & Continue
          </Button>
        </div>
        <DialogFooter>
          <p className="text-xs text-muted-foreground text-center w-full">
            By signing in, you agree to our terms of service.
          </p>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
