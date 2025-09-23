'use server';

import { cookies } from 'next/headers';
import { createClient } from '@/lib/supabase/server';
import { v4 as uuidv4 } from 'uuid';

const WEBHOOK_URL = 'https://heyphysis.app.n8n.cloud/webhook/Chat';

export async function askQuestion(question: string): Promise<{ answer: string; sources: string[] }> {
  const cookieStore = cookies();
  const supabase = createClient(cookieStore);
  
  let sessionId: string;

  const { data: { user } } = await supabase.auth.getUser();

  if (user) {
    sessionId = user.id;
  } else {
    sessionId = uuidv4();
  }

  try {
    const response = await fetch(WEBHOOK_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ question, sessionId }),
    });

    if (!response.ok) {
      console.error('Webhook response error:', response.status, response.statusText);
      const errorBody = await response.text();
      console.error('Error body:', errorBody);
      throw new Error(`Webhook response was not ok: ${response.statusText}`);
    }

    const answer = await response.text();
    const sources: string[] = []; // Placeholder for sources if webhook provides them in future

    if (user) {
      const { error } = await supabase
        .from('chats')
        .insert([
          { user_id: user.id, question, answer, sources },
        ]);

      if (error) {
        console.error('Error saving chat to database:', error);
        // We can decide if we want to throw an error here or just log it
        // For now, we'll just log it and still return the answer to the user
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
