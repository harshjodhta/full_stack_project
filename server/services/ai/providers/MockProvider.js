export default class MockProvider {
  async chat(messages){
    const last = messages.filter(m=>m.role==='user').pop();
    return `You said: "${last?.content || ''}"`;
  }
  async streamChat(messages, _cfg, cbs){
    const s = await this.chat(messages);
    for (const chunk of s.match(/.{1,8}/g) || []) {
      await new Promise(r => setTimeout(r, 10));
      cbs.onToken(chunk);
    }
    cbs.onEnd?.({ provider:'mock' });
  }
}
