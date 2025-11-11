import OpenAI from 'openai';

export default class OpenAIProvider {
  constructor(apiKey){
    if (!apiKey) console.warn('[OpenAIProvider] Missing OPENAI_API_KEY');
    this.client = new OpenAI({ apiKey: apiKey || 'x' });
  }

  async chat(messages, cfg = {}){
    const resp = await this.client.chat.completions.create({
      model: cfg.model || 'gpt-4o-mini',
      temperature: cfg.temperature ?? 0.7,
      messages: messages.map(m => ({ role: m.role, content: m.content }))
    });
    return resp.choices?.[0]?.message?.content || '';
  }

  async streamChat(messages, cfg = {}, cbs){
    try{
      const stream = await this.client.chat.completions.create({
        model: cfg.model || 'gpt-4o-mini',
        temperature: cfg.temperature ?? 0.7,
        stream: true,
        messages: messages.map(m => ({ role: m.role, content: m.content }))
      });
      for await (const part of stream){
        const delta = part.choices?.[0]?.delta?.content || '';
        if (delta) cbs.onToken(delta);
      }
      cbs.onEnd?.({ provider:'openai' });
    }catch(e){
      cbs.onError?.(e);
    }
  }
}
