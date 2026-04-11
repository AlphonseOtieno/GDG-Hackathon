import { useState } from 'react'
import { supabase } from '../lib/supabase'
import { useNavigate } from 'react-router-dom'
 
export default function Signup() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [name, setName] = useState('')
  const [message, setMessage] = useState('')
  const navigate = useNavigate()
 
  const handleSignup = async () => {
    const { data, error } = await supabase.auth.signUp({ email, password })
    if (error || !data.user) {
      console.error(error)
      setMessage('Sign up failed: ' + (error?.message ?? 'Unknown error'))
      return
    }
    const { error: profileError } = await supabase.from('profiles').insert({
      id: data.user.id,
      full_name: name,
      email,
      role: 'volunteer'
    })
    if (profileError) {
      console.error('Profile insert failed:', profileError)
      setMessage('Account created but profile setup failed. Please contact support.')
      return
    }
    navigate('/volunteer')
  }
 
  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;600;700;800&family=DM+Sans:wght@300;400;500&display=swap');
 
        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
 
        .auth-root {
          min-height: 100vh;
          background: #0a0a0f;
          display: flex;
          align-items: center;
          justify-content: center;
          font-family: 'DM Sans', sans-serif;
          position: relative;
          overflow: hidden;
        }
 
        .auth-root::before {
          content: '';
          position: absolute;
          width: 600px; height: 600px;
          background: radial-gradient(circle, rgba(99,220,180,0.12) 0%, transparent 70%);
          top: -100px; right: -100px;
          pointer-events: none;
        }
 
        .auth-root::after {
          content: '';
          position: absolute;
          width: 400px; height: 400px;
          background: radial-gradient(circle, rgba(99,180,220,0.08) 0%, transparent 70%);
          bottom: -50px; left: -50px;
          pointer-events: none;
        }
 
        .auth-card {
          width: 100%;
          max-width: 420px;
          margin: 24px;
          background: rgba(255,255,255,0.03);
          border: 1px solid rgba(255,255,255,0.08);
          border-radius: 24px;
          padding: 48px 40px;
          backdrop-filter: blur(20px);
          position: relative;
          z-index: 1;
          animation: fadeUp 0.5s ease both;
        }
 
        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
 
        .auth-badge {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          font-size: 11px;
          font-weight: 600;
          letter-spacing: 2px;
          text-transform: uppercase;
          color: #63dcb4;
          margin-bottom: 20px;
        }
 
        .auth-badge::before {
          content: '';
          width: 6px; height: 6px;
          border-radius: 50%;
          background: #63dcb4;
          animation: pulse 2s ease infinite;
        }
 
        @keyframes pulse {
          0%, 100% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.5; transform: scale(0.8); }
        }
 
        .auth-title {
          font-family: 'Syne', sans-serif;
          font-size: 36px;
          font-weight: 800;
          color: #f0f0f0;
          line-height: 1.1;
          margin-bottom: 8px;
        }
 
        .auth-subtitle {
          font-size: 14px;
          color: rgba(255,255,255,0.4);
          margin-bottom: 36px;
          font-weight: 300;
        }
 
        .field-group {
          display: flex;
          flex-direction: column;
          gap: 14px;
          margin-bottom: 24px;
        }
 
        .field-label {
          font-size: 12px;
          font-weight: 500;
          color: rgba(255,255,255,0.5);
          letter-spacing: 0.5px;
          margin-bottom: 6px;
          display: block;
        }
 
        .auth-input {
          width: 100%;
          padding: 13px 16px;
          background: rgba(255,255,255,0.05);
          border: 1px solid rgba(255,255,255,0.1);
          border-radius: 12px;
          color: #f0f0f0;
          font-size: 15px;
          font-family: 'DM Sans', sans-serif;
          outline: none;
          transition: border-color 0.2s, background 0.2s;
        }
 
        .auth-input::placeholder { color: rgba(255,255,255,0.2); }
 
        .auth-input:focus {
          border-color: rgba(99,220,180,0.5);
          background: rgba(99,220,180,0.05);
        }
 
        .auth-btn {
          width: 100%;
          padding: 14px;
          background: #63dcb4;
          color: #0a0a0f;
          border: none;
          border-radius: 12px;
          font-size: 15px;
          font-weight: 700;
          font-family: 'Syne', sans-serif;
          cursor: pointer;
          transition: transform 0.15s, box-shadow 0.15s;
          letter-spacing: 0.3px;
        }
 
        .auth-btn:hover {
          transform: translateY(-1px);
          box-shadow: 0 8px 24px rgba(99,220,180,0.3);
        }
 
        .auth-btn:active { transform: translateY(0); }
 
        .auth-error {
          margin-top: 14px;
          padding: 12px 16px;
          background: rgba(220,99,99,0.1);
          border: 1px solid rgba(220,99,99,0.2);
          border-radius: 10px;
          color: #dc6363;
          font-size: 13px;
          text-align: center;
        }
 
        .auth-link-row {
          text-align: center;
          margin-top: 20px;
          font-size: 14px;
          color: rgba(255,255,255,0.35);
        }
 
        .auth-link-row a {
          color: #63dcb4;
          text-decoration: none;
          font-weight: 500;
        }
 
        .auth-link-row a:hover { text-decoration: underline; }
      `}</style>
 
      <div className="auth-root">
        <div className="auth-card">
          <div className="auth-badge">June Bug Center</div>
          <h1 className="auth-title">Join as a volunteer.</h1>
          <p className="auth-subtitle">Create your account to start signing up for shifts.</p>
 
          <div className="field-group">
            <div>
              <label className="field-label">Full Name</label>
              <input className="auth-input" placeholder="Jane Smith" onChange={e => setName(e.target.value)} />
            </div>
            <div>
              <label className="field-label">Email</label>
              <input className="auth-input" placeholder="you@example.com" onChange={e => setEmail(e.target.value)} />
            </div>
            <div>
              <label className="field-label">Password</label>
              <input className="auth-input" placeholder="••••••••" type="password" onChange={e => setPassword(e.target.value)} />
            </div>
          </div>
 
          <button className="auth-btn" onClick={handleSignup}>Create Account</button>
          {message && <div className="auth-error">{message}</div>}
 
          <p className="auth-link-row">
            Already have an account? <a href="/login">Sign in</a>
          </p>
        </div>
      </div>
    </>
  )
}