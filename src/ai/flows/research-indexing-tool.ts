'use server';

/**
 * @fileOverview An AI agent to index clinical research documents and provide concise answers.
 *
 * - getIndexedResearch - A function that handles the research indexing process.
 * - GetIndexedResearchInput - The input type for the getIndexedResearch function.
 * - GetIndexedResearchOutput - The return type for the getIndexedResearch function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GetIndexedResearchInputSchema = z.object({
  question: z.string().describe('The clinical question to be answered.'),
  indexedDocuments: z
    .string()
    .describe(
      'The clinical research documents that have been indexed. Each document should be the content of the paper itself.'
    ),
});
export type GetIndexedResearchInput = z.infer<typeof GetIndexedResearchInputSchema>;

const GetIndexedResearchOutputSchema = z.object({
  answer: z.string().describe('A concise, evidence-backed answer to the question.'),
  sources: z.array(z.string()).describe('A list of relevant research study sources.'),
});
export type GetIndexedResearchOutput = z.infer<typeof GetIndexedResearchOutputSchema>;

export async function getIndexedResearch(input: GetIndexedResearchInput): Promise<GetIndexedResearchOutput> {
  return getIndexedResearchFlow(input);
}

const researchIndexingTool = ai.defineTool({
  name: 'researchIndexingTool',
  description: 'Uses clinical research documents to answer clinical questions.',
  inputSchema: GetIndexedResearchInputSchema,
  outputSchema: GetIndexedResearchOutputSchema,
},
async (input) => {
    // Placeholder implementation for indexing and retrieval logic
  return {
    answer: 'Concise answer from indexed research. Implement the retrieval logic here.',
    sources: [
      'Source 1. Implement source retrieval logic here.',
      'Source 2. Implement source retrieval logic here.',
    ],
  };
});

const getIndexedResearchPrompt = ai.definePrompt({
  name: 'getIndexedResearchPrompt',
  tools: [researchIndexingTool],
  input: {schema: GetIndexedResearchInputSchema},
  output: {schema: GetIndexedResearchOutputSchema},
  prompt: `Answer the following clinical question using the provided research documents.  Include a list of sources. If there isn't an answer, say that you couldn't find one.\nQuestion: {{{question}}}\nIndexed Documents: {{{indexedDocuments}}}`,  // Changed to triple braces
});

const getIndexedResearchFlow = ai.defineFlow(
  {
    name: 'getIndexedResearchFlow',
    inputSchema: GetIndexedResearchInputSchema,
    outputSchema: GetIndexedResearchOutputSchema,
  },
  async input => {
    const {output} = await getIndexedResearchPrompt(input);
    return output!;
  }
);
