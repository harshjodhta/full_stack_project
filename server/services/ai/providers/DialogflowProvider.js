export default class DialogflowProvider {
  constructor(){
    // Wire @google-cloud/dialogflow if you want real DF; this is a safe stub.
  }
  async chat(messages){
    const last = messages.filter(m => m.role === 'user').pop();
    return `Dialogflow stub response to: ${last?.content || ''}`;
  }
  async streamChat(messages, _cfg, cbs){
    const txt = await this.chat(messages);
    for (const chunk of txt.match(/.{1,12}/g) || []) {
      await new Promise(r => setTimeout(r, 20));
      cbs.onToken(chunk);
    }
    cbs.onEnd?.({ provider:'dialogflow' });
  }
}
