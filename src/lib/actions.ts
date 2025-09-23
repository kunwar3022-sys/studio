'use server';

const WEBHOOK_URL = 'https://heyphysis.app.n8n.cloud/webhook/Chat';

export async function askQuestion(question: string): Promise<{ answer: string; sources: string[] }> {
  try {
    const response = await fetch(WEBHOOK_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ question }),
    });

    if (!response.ok) {
      console.error('Webhook response error:', response.status, response.statusText);
      const errorBody = await response.text();
      console.error('Error body:', errorBody);
      throw new Error(`Webhook response was not ok: ${response.statusText}`);
    }

    const result = await response.json();

    const answer = result.answer || "I couldn't find an answer.";
    const sources = result.sources || [];

    return { answer, sources };

  } catch (error) {
    console.error('Error in askQuestion server action:', error);
    return {
      answer: "I'm having trouble connecting to my knowledge base right now. Please try again in a moment.",
      sources: [],
    };
  }
}
