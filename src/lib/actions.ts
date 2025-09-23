'use server';

import { getIndexedResearch } from '@/ai/flows/research-indexing-tool';
// Placeholder for Supabase server client
// import { createClient } from '@/lib/supabase/server'; 
// import { cookies } from 'next/headers';

const WEBHOOK_URL = 'https://heyphysis.app.n8n.cloud/webhook-test/f918c1e1-9bac-46e5-8b15-2619e1cadfa1';

export async function askQuestion(question: string): Promise<{ answer: string; sources: string[] }> {
  try {
    // We provide generic context as the UI does not specify documents.
    const researchResult = await getIndexedResearch({
      question,
      indexedDocuments: 'A collection of peer-reviewed medical research papers and clinical studies.',
    });

    if (!researchResult || !researchResult.answer || researchResult.answer.includes("couldn't find")) {
      return {
        answer: "I couldn’t find a clear answer in the indexed documents — please consult a clinician or provide a more specific question.",
        sources: [],
      };
    }

    const { answer, sources } = researchResult;

    // Placeholder for saving chat to Supabase. Uncomment when Supabase is configured.
    /*
    const cookieStore = cookies();
    const supabase = createClient(cookieStore);
    const { data: { user } } = await supabase.auth.getUser();
    if (user) {
      const { error } = await supabase.from('chats').insert({
        user_id: user.id,
        question,
        answer,
        sources,
        timestamp: new Date().toISOString(),
      });
      if (error) console.error('Supabase insert error:', error);
    }
    */

    // Placeholder for calling the webhook. Uncomment when ready to activate.
    /*
    fetch(WEBHOOK_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ question, answer, sources }),
    }).catch(console.error);
    */

    return { answer, sources };

  } catch (error) {
    console.error('Error in askQuestion server action:', error);
    return {
      answer: "I'm having trouble connecting to my knowledge base right now. Please try again in a moment.",
      sources: [],
    };
  }
}
