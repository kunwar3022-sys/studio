'use server';

import { cookies } from 'next/headers';
import { createClient } from '@/lib/supabase/server';
import { v4 as uuidv4 } from 'uuid';

const WEBHOOK_URL = 'https://heyphysis.app.n8n.cloud/webhook/Chat';

export async function askQuestion(
  question: string,
  chatId: string | null
): Promise<{ answer: string; sources: string[]; chatId: string, title: string | null }> {
  const cookieStore = cookies();
  const supabase = createClient(cookieStore);
  
  let sessionId: string;
  const newChatId = chatId || uuidv4();
  let title: string | null = null;

  const { data: { user } } = await supabase.auth.getUser();

  if (user) {
    sessionId = user.id;
  } else {
    // This flow is for logged-in users, but as a fallback:
    sessionId = uuidv4();
  }

  try {
    const response = await fetch(WEBHOOK_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ question, sessionId, chatId: newChatId }),
    });

    if (!response.ok) {
      console.error('Webhook response error:', response.status, response.statusText);
      const errorBody = await response.text();
      console.error('Error body:', errorBody);
      throw new Error(`Webhook response was not ok: ${response.statusText}`);
    }

    const answer = await response.text();
    const sources: string[] = []; // The webhook returns text, so sources are empty.

    if (user) {
      if (!chatId) {
        // This is the first message of a new chat, set the title.
        title = question;
      }

      const { error } = await supabase
        .from('chats')
        .insert([
          { user_id: user.id, question, answer, sources, chat_id: newChatId, title: title },
        ]);

      if (error) {
        console.error('Error saving chat to database:', error);
      }
    }
    
    return { answer, sources, chatId: newChatId, title };

  } catch (error) {
    console.error('Error in askQuestion server action:', error);
    return {
      answer: "I'm having trouble connecting to my knowledge base right now. Please try again in a moment.",
      sources: [],
      chatId: newChatId,
      title: null,
    };
  }
}
