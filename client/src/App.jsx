import React, { useEffect, useState } from 'react';
import ChatWindow from './components/ChatWindow';
import { authLogin } from './api';

export default function App(){
  const [token, setToken] = useState('');
  const [email, setEmail] = useState('demo@example.com');
  const [password, setPassword] = useState('demopassword');

  async function login(){
    const r = await authLogin(email, password).catch(()=>null);
    console.log("LOGIN RESPONSE:", r);
    if(!r){ alert('Login failed. Register first via /api/auth/register'); return; }
    setToken(r.token);
  }

  useEffect(()=>{ /* auto-login if token persisted; omitted for brevity */ },[]);

  if(!token){
    return (
      <div style={{ display:'grid', placeItems:'center', height:'100vh' }}>
        <div style={{ padding:24, border:'1px solid #eee', borderRadius:12 }}>
          <h2>Login</h2>
          <input placeholder="Email" value={email} onChange={e=>setEmail(e.target.value)} />
          <input placeholder="Password" type="password" value={password} onChange={e=>setPassword(e.target.value)} />
          <div><button onClick={login}>Login</button></div>
          <div style={{ fontSize:12, color:'#666', marginTop:8 }}>Register via POST /api/auth/register if this is first run.</div>
        </div>
      </div>
    );
  }
  return <ChatWindow token={token} />;
}