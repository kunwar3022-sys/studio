# **App Name**: Physis Chat

## Core Features:

- Evidence-Based Chat: Accept a user-entered clinical question, submit it to the research database using the webhook https://heyphysis.app.n8n.cloud/webhook-test/f918c1e1-9bac-46e5-8b15-2619e1cadfa1, and return a concise, evidence-backed answer and list of sources.
- Research Indexing Tool: Uses an LLM tool to incorporate results of indexing documents to provide short answers and links to research studies that have been indexed
- User Authentication: Implement user sign-in functionality and save user chat history, via Supabase auth hooks. Save chats to Supabase chats table with fields: user_id, question, answer, sources, and timestamp.
- Anonymous Demo Mode: Allow limited anonymous usage (one demo question) before prompting the user to sign in.
- Visual Thinking State: Show a clear visual indicator (text: Thinking…) while waiting for a response from the webhook.

## Style Guidelines:

- Primary color: Deep blue (#003049) for a sophisticated and trustworthy feel, inspired by the Bolt.new aesthetic.
- Background color: A gradient from dark blue (#003049) to a slightly lighter blue (#4169E1) to create depth and visual interest.
- Accent color: A bright, electric blue (#0077B6) to highlight interactive elements and calls to action, drawing attention without being overwhelming.
- Body and headline font: 'Nunito Sans', a modern sans-serif font known for its excellent readability and clean lines.
- Use simple, professional icons in a thin line style, colored in the electric blue accent color.
- Design a clean, single-page layout with a prominent chat interface at the top, similar to Bolt.new, but with a clinical focus.
- Subtle animations for chat messages and loading states to improve user experience, with a smooth, professional feel.
- A subtle, animated wave effect at the bottom of the hero section, mimicking the visual element in Bolt.new, but in shades of blue to maintain the clinical theme.