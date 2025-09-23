'use server';

import { createClient } from '@/lib/supabase/server'; 
import { cookies } from 'next/headers';

const WEBHOOK_URL = 'https://heyphysis.app.n8n.cloud/webhook-test/Chat';

export async function askQuestion(question: string): Promise<{ answer: string; sources: string[] }> {
  try {
    // Send the question to the n8n webhook
    const response = await fetch(WEBHOOK_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ question }),
    });

    if (!response.ok) {
      throw new Error(`Webhook response was not ok: ${response.statusText}`);
    }

    const result = await response.json();

    const answer = result.answer || "I couldn't find an answer.";
    const sources = result.sources || [];

    // Save chat to Supabase for logged-in users
    const cookieStore = cookies();
    const supabase = createClient(cookieStore);
    const { data: { user } } = await supabase.auth.getUser();

    if (user) {
      const { error } = await supabase.from('chats').insert({
        user_id: user.id,
        question,
        answer,
        sources,
      });
      if (error) {
        console.error('Supabase insert error:', error);
      }
    }

    return { answer, sources };

  } catch (error) {
    console.error('Error in askQuestion server action:', error);
    return {
      answer: "I'm having trouble connecting to my knowledge base right now. Please try again in a moment.",
      sources: [],
    };
  }
}
