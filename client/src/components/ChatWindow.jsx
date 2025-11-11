import React, { useEffect, useRef, useState } from 'react';
import { createSession, getHistory, clearSession, summarizeSession, exportConversation, streamSSE } from '../api';
import ProviderPicker from './ProviderPicker';

export default function ChatWindow({ token }){
  const [provider, setProvider] = useState('google');
  const [model, setModel] = useState('gemini-2.5-flash');
  const [conversation, setConversation] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [streaming, setStreaming] = useState(false);

  async function newSession(){
    const { conversationId } = await createSession(token, { provider, model });
    setConversation({ _id: conversationId, provider, model });
    setMessages([]);
  }

  async function loadHistory(conversationId){
    const { conversation: c, messages: m } = await getHistory(token, conversationId);
    setConversation(c); setMessages(m);
  }

  async function onSend(){
    if(!input.trim()) return;
    const tempUser = { role:'user', content: input, createdAt: new Date().toISOString() };
    const tempAsst = { role:'assistant', content:'', createdAt: new Date().toISOString(), streaming:true };
    setMessages(m=>[...m, tempUser, tempAsst]);
    setStreaming(true);

    const sse = await streamSSE({ token, conversationId: conversation?._id, message: input, provider, model });
    let idx = messages.length + 1;
    for await (const { event, data } of sse.events()){
      if(event==='token') setMessages(m=>{ const arr=[...m]; arr[idx] = { ...arr[idx], content: arr[idx].content + data.t }; return arr; });
      if(event==='end'){ setStreaming(false); if(!conversation) { // reload new convo id if created server-side
        // optional: re-fetch latest conversations if you also expose list API
      } break; }
      if(event==='error'){ setStreaming(false); alert(data.message); break; }
    }
    setInput('');
  }

  async function onClear(){ if(!conversation) return; await clearSession(token, conversation._id); setMessages([]); }
  async function onSummarize(){ if(!conversation) return; const r = await summarizeSession(token, conversation._id); alert(r.summary || 'No summary'); }
  async function onExport(){ if(!conversation) return; const blob = await exportConversation(token, conversation._id); const url = URL.createObjectURL(blob); const a=document.createElement('a'); a.href=url; a.download=`conversation-${conversation._id}.json`; a.click(); URL.revokeObjectURL(url); }

  return (
    <div style={{ display:'flex', height:'100vh' }}>
      <div style={{ width:300, borderRight:'1px solid #eee', padding:12 }}>
        <h2>AI Chat</h2>
        <ProviderPicker provider={provider} setProvider={setProvider} model={model} setModel={setModel} />
        <div style={{ display:'flex', gap:8, marginTop:12 }}>
          <button onClick={newSession}>New Session</button>
          <button onClick={onClear} disabled={!conversation}>Clear</button>
          <button onClick={onSummarize} disabled={!conversation}>Summarize</button>
          <button onClick={onExport} disabled={!conversation}>Export</button>
        </div>
        <div style={{ marginTop:12, fontSize:12, color:'#666' }}>
          {conversation ? `Active: ${conversation._id}` : 'No session yet'}
        </div>
      </div>
      <div style={{ flex:1, display:'flex', flexDirection:'column' }}>
        <div style={{ flex:1, padding:16, overflow:'auto' }}>
          {messages.map((m,i)=> (
            <div key={i} style={{ maxWidth:760, margin:'8px 0', padding:'10px 12px', borderRadius:12, background: m.role==='user' ? '#e6f0ff' : '#f5f5f5', alignSelf: m.role==='user' ? 'flex-end':'flex-start' }}>
              <div style={{ fontSize:12, color:'#666' }}>{m.role} • {new Date(m.createdAt||Date.now()).toLocaleTimeString()}</div>
              <div>{m.content}</div>
            </div>
          ))}
          {streaming && <div style={{ background:'#f5f5f5', padding:10, borderRadius:12, display:'inline-block' }}><em>Assistant is typing…</em></div>}
        </div>
        <div style={{ display:'flex', gap:8, padding:12, borderTop:'1px solid #eee' }}>
          <input style={{ flex:1 }} placeholder="Type your message…" value={input} onChange={e=>setInput(e.target.value)} onKeyDown={e=> e.key==='Enter' && onSend()} />
          <button onClick={onSend} disabled={streaming}>Send</button>
        </div>
      </div>
    </div>
  );
}
