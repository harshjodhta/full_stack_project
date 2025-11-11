import React from 'react';
export default function ProviderPicker({ provider, setProvider, model, setModel }){
  return (
    <div style={{ display:'flex', gap:8, alignItems:'center', flexWrap:'wrap' }}>
      <label>Provider
        <select value={provider} onChange={e=>setProvider(e.target.value)}>
          <option value="google">Google (Gemini)</option>
          <option value="openai">OpenAI</option>
          <option value="mock">Mock</option>
          <option value="dialogflow">Dialogflow (stub)</option>
        </select>
      </label>
      <label>Model
        <input value={model} onChange={e=>setModel(e.target.value)} style={{ minWidth:240 }}/>
      </label>
    </div>
  );
}
