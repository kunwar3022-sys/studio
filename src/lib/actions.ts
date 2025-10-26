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
  
  const newChatId = chatId || uuidv4();
  let title: string | null = null;

  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    // This should ideally not be reached if checks are done on the client
    throw new Error('User not authenticated');
  }

  const sessionId = user.id;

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

    // If this is the first message of a new chat, set the title.
    if (!chatId) {
      title = question;
    }

    const { error } = await supabase
      .from('chats')
      .insert([
        { user_id: user.id, question, answer, sources, chat_id: newChatId, title: title },
      ]);

    if (error) {
      console.error('Error saving chat to database:', error);
      // Even if saving fails, we should still return the answer to the user.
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

export async function deleteChat(
  chatId: string
): Promise<{ success: boolean; error?: string }> {
  const cookieStore = cookies();
  const supabase = createClient(cookieStore);

  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return { success: false, error: 'User not authenticated' };
  }

  const { error } = await supabase
    .from('chats')
    .delete()
    .eq('user_id', user.id)
    .eq('chat_id', chatId);

  if (error) {
    console.error('Error deleting chat:', error);
    return { success: false, error: 'Could not delete chat.' };
  }

  return { success: true };
}
