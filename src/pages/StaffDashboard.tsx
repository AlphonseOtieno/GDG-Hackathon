import { useState } from 'react'
import { supabase } from '../lib/supabase'
import { useNavigate } from 'react-router-dom'
 
export default function StaffDashboard() {
  const [title, setTitle] = useState('')
  const [date, setDate] = useState('')
  const [startTime, setStartTime] = useState('')
  const [endTime, setEndTime] = useState('')
  const [slots, setSlots] = useState(1)
  const [message, setMessage] = useState('')
  const navigate = useNavigate()
 
  const handlePostShift = async () => {
    const { data: { user } } = await supabase.auth.getUser()
    const { error } = await supabase.from('shifts').insert({
      title, date,
      start_time: startTime,
      end_time: endTime,
      slots_available: slots,
      created_by: user?.id
    })
    if (error) {
      console.error(error)
      setMessage('error:Error posting shift')
    } else {
      setMessage('success:Shift posted successfully!')
      setTitle(''); setDate(''); setStartTime(''); setEndTime(''); setSlots(1)
    }
  }
 
  const handleLogout = async () => {
    await supabase.auth.signOut()
    navigate('/login')
  }
 
  const isError = message.startsWith('error:')
  const displayMsg = message.replace(/^(error|success):/, '')
 
  return (
<<<<<<< HEAD
    <div>
      <h1>Staff Dashboard</h1>

      <h2>Post a New Shift</h2>
      <input placeholder="Shift title" value={title} onChange={e => setTitle(e.target.value)} />
      <input type="date" value={date} onChange={e => setDate(e.target.value)} />
      <input type="time" value={startTime} onChange={e => setStartTime(e.target.value)} />
      <input type="time" value={endTime} onChange={e => setEndTime(e.target.value)} />
      <input type="number" min={1} value={slots} onChange={e => setSlots(Number(e.target.value))} />
      <button onClick={handlePostShift}>Post Shift</button>
      {message && <p>{message}</p>}

      <button onClick={() => navigate('/staff/profile')}>My Profile</button>
      <button onClick={handleLogout}>Log Out</button>
    </div>
=======
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;600;700;800&family=DM+Sans:wght@300;400;500&display=swap');
 
        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
 
        .dash-root {
          min-height: 100vh;
          background: #0a0a0f;
          font-family: 'DM Sans', sans-serif;
          color: #f0f0f0;
          position: relative;
          overflow-x: hidden;
        }
 
        .dash-root::before {
          content: '';
          position: fixed;
          width: 700px; height: 700px;
          background: radial-gradient(circle, rgba(99,220,180,0.07) 0%, transparent 65%);
          top: -200px; right: -200px;
          pointer-events: none;
        }
 
        .topbar {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 20px 40px;
          border-bottom: 1px solid rgba(255,255,255,0.06);
          position: relative;
          z-index: 1;
        }
 
        .topbar-brand {
          display: flex;
          align-items: center;
          gap: 10px;
        }
 
        .topbar-dot {
          width: 8px; height: 8px;
          border-radius: 50%;
          background: #63dcb4;
          animation: pulse 2s ease infinite;
        }
 
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.4; }
        }
 
        .topbar-name {
          font-family: 'Syne', sans-serif;
          font-weight: 700;
          font-size: 15px;
          color: rgba(255,255,255,0.7);
          letter-spacing: 0.5px;
        }
 
        .topbar-role {
          font-size: 11px;
          font-weight: 600;
          letter-spacing: 2px;
          text-transform: uppercase;
          color: #63dcb4;
          background: rgba(99,220,180,0.1);
          border: 1px solid rgba(99,220,180,0.2);
          border-radius: 20px;
          padding: 3px 10px;
        }
 
        .logout-btn {
          padding: 8px 18px;
          background: transparent;
          border: 1px solid rgba(255,255,255,0.12);
          border-radius: 8px;
          color: rgba(255,255,255,0.5);
          font-size: 13px;
          font-family: 'DM Sans', sans-serif;
          cursor: pointer;
          transition: border-color 0.2s, color 0.2s;
        }
 
        .logout-btn:hover {
          border-color: rgba(255,255,255,0.3);
          color: rgba(255,255,255,0.8);
        }
 
        .dash-body {
          max-width: 680px;
          margin: 0 auto;
          padding: 56px 24px;
          position: relative;
          z-index: 1;
          animation: fadeUp 0.5s ease both;
        }
 
        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(16px); }
          to { opacity: 1; transform: translateY(0); }
        }
 
        .page-eyebrow {
          font-size: 11px;
          font-weight: 600;
          letter-spacing: 2.5px;
          text-transform: uppercase;
          color: #63dcb4;
          margin-bottom: 12px;
        }
 
        .page-title {
          font-family: 'Syne', sans-serif;
          font-size: 42px;
          font-weight: 800;
          color: #f0f0f0;
          line-height: 1.05;
          margin-bottom: 10px;
        }
 
        .page-sub {
          font-size: 15px;
          color: rgba(255,255,255,0.35);
          font-weight: 300;
          margin-bottom: 48px;
        }
 
        .card {
          background: rgba(255,255,255,0.03);
          border: 1px solid rgba(255,255,255,0.08);
          border-radius: 20px;
          padding: 36px;
          backdrop-filter: blur(10px);
        }
 
        .card-title {
          font-family: 'Syne', sans-serif;
          font-size: 18px;
          font-weight: 700;
          color: #f0f0f0;
          margin-bottom: 28px;
        }
 
        .form-grid {
          display: grid;
          gap: 18px;
        }
 
        .form-row {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 14px;
        }
 
        .field-label {
          font-size: 12px;
          font-weight: 500;
          color: rgba(255,255,255,0.45);
          letter-spacing: 0.5px;
          margin-bottom: 7px;
          display: block;
        }
 
        .form-input {
          width: 100%;
          padding: 12px 14px;
          background: rgba(255,255,255,0.05);
          border: 1px solid rgba(255,255,255,0.09);
          border-radius: 10px;
          color: #f0f0f0;
          font-size: 14px;
          font-family: 'DM Sans', sans-serif;
          outline: none;
          transition: border-color 0.2s, background 0.2s;
          color-scheme: dark;
        }
 
        .form-input::placeholder { color: rgba(255,255,255,0.18); }
 
        .form-input:focus {
          border-color: rgba(99,220,180,0.45);
          background: rgba(99,220,180,0.04);
        }
 
        .form-footer {
          display: flex;
          align-items: center;
          gap: 14px;
          margin-top: 28px;
        }
 
        .submit-btn {
          padding: 13px 28px;
          background: #63dcb4;
          color: #0a0a0f;
          border: none;
          border-radius: 10px;
          font-size: 14px;
          font-weight: 700;
          font-family: 'Syne', sans-serif;
          cursor: pointer;
          transition: transform 0.15s, box-shadow 0.15s;
          letter-spacing: 0.3px;
        }
 
        .submit-btn:hover {
          transform: translateY(-1px);
          box-shadow: 0 6px 20px rgba(99,220,180,0.3);
        }
 
        .submit-btn:active { transform: translateY(0); }
 
        .msg {
          font-size: 13px;
          font-weight: 500;
          padding: 10px 14px;
          border-radius: 8px;
        }
 
        .msg.success {
          color: #63dcb4;
          background: rgba(99,220,180,0.08);
          border: 1px solid rgba(99,220,180,0.2);
        }
 
        .msg.error {
          color: #dc6363;
          background: rgba(220,99,99,0.08);
          border: 1px solid rgba(220,99,99,0.2);
        }
      `}</style>
 
      <div className="dash-root">
        <div className="topbar">
          <div className="topbar-brand">
            <div className="topbar-dot" />
            <span className="topbar-name">June Bug Center</span>
            <span className="topbar-role">Staff</span>
          </div>
          <button className="logout-btn" onClick={handleLogout}>Log out</button>
        </div>
 
        <div className="dash-body">
          <p className="page-eyebrow">Staff Dashboard</p>
          <h1 className="page-title">Manage Shifts</h1>
          <p className="page-sub">Post open time slots for volunteers to sign up.</p>
 
          <div className="card">
            <h2 className="card-title">Post a New Shift</h2>
            <div className="form-grid">
              <div>
                <label className="field-label">Shift Title</label>
                <input className="form-input" placeholder="e.g. Morning Intake" value={title} onChange={e => setTitle(e.target.value)} />
              </div>
              <div className="form-row">
                <div>
                  <label className="field-label">Date</label>
                  <input className="form-input" type="date" value={date} onChange={e => setDate(e.target.value)} />
                </div>
                <div>
                  <label className="field-label">Volunteers Needed</label>
                  <input className="form-input" type="number" min={1} value={slots} onChange={e => setSlots(Number(e.target.value))} />
                </div>
              </div>
              <div className="form-row">
                <div>
                  <label className="field-label">Start Time</label>
                  <input className="form-input" type="time" value={startTime} onChange={e => setStartTime(e.target.value)} />
                </div>
                <div>
                  <label className="field-label">End Time</label>
                  <input className="form-input" type="time" value={endTime} onChange={e => setEndTime(e.target.value)} />
                </div>
              </div>
            </div>
 
            <div className="form-footer">
              <button className="submit-btn" onClick={handlePostShift}>Post Shift</button>
              {message && <span className={`msg ${isError ? 'error' : 'success'}`}>{displayMsg}</span>}
            </div>
          </div>
        </div>
      </div>
    </>
>>>>>>> e9cce48 (updated frontend UI)
  )
}