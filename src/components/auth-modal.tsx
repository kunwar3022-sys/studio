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
import { createClient } from "@/lib/supabase/client";

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
}

async function handleSignIn() {
  const supabase = createClient();
  const { error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo: `${location.origin}/auth/callback`,
    },
  });
  if (error) console.log('Sign in error:', error.message);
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
            <LogIn className="mr-2 h-4 w-4" /> Sign In with Google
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
