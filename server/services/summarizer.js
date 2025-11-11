import AIProviderFactory from './ai/AIProviderFactory.js';

// very light: summarize when history text is large
export async function summarizeIfNeeded(conversation, history, force = false){
  const length = history.reduce((a, m) => a + (m.content?.length || 0), 0);
  if (!force && length < 4000) return { summary: conversation.summary };

  const svc = AIProviderFactory.getProvider(conversation.provider || 'google');
  const sys = { role:'system', content:'Summarize the conversation concisely; retain key facts, tasks, constraints, names, and preferences.' };
  const user = { role:'user', content: history.map(m => `[${m.role}] ${m.content}`).join('\n') };
  const text = await svc.chat([sys, user], { model: conversation.model });
  await conversation.updateOne({ summary: text, lastActiveAt: new Date() });
  return { summary: text };
}
