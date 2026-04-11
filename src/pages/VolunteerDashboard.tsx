import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { useNavigate } from 'react-router-dom'

export default function VolunteerDashboard() {
  const [shifts, setShifts] = useState<any[]>([])
  const [message, setMessage] = useState('')
  const navigate = useNavigate()

  useEffect(() => {
    const fetchShifts = async () => {
      const { data, error } = await supabase
        .from('shifts')
        .select('*')
        .order('date', { ascending: true })

      if (error) console.error(error)
      else setShifts(data)
    }
    fetchShifts()
  }, [])

  const handleSignup = async (shiftId: number) => {
    const { data: { user } } = await supabase.auth.getUser()

    const { error } = await supabase.from('signups').insert({
      shift_id: shiftId,
      volunteer_id: user?.id,
      status: 'pending'
    })

    if (error) {
      console.error(error)
      setMessage('Error signing up for shift')
    } else {
      setMessage('Successfully signed up!')
    }
  }

  const handleLogout = async () => {
    await supabase.auth.signOut()
    navigate('/login')
  }

  return (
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
          background: radial-gradient(circle, rgba(99,180,220,0.07) 0%, transparent 65%);
          top: -200px; left: -200px;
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
          background: #63b4dc;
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
        }

        .topbar-role {
          font-size: 11px;
          font-weight: 600;
          letter-spacing: 2px;
          text-transform: uppercase;
          color: #63b4dc;
          background: rgba(99,180,220,0.1);
          border: 1px solid rgba(99,180,220,0.2);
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
          color: #63b4dc;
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

        .action-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 16px;
        }

        .action-card {
          background: rgba(255,255,255,0.03);
          border: 1px solid rgba(255,255,255,0.08);
          border-radius: 18px;
          padding: 28px 24px;
          cursor: pointer;
          transition: border-color 0.2s, background 0.2s, transform 0.15s;
          text-align: left;
        }

        .action-card:hover {
          border-color: rgba(99,180,220,0.3);
          background: rgba(99,180,220,0.04);
          transform: translateY(-2px);
        }

        .action-icon {
          font-size: 24px;
          margin-bottom: 14px;
        }

        .action-title {
          font-family: 'Syne', sans-serif;
          font-size: 16px;
          font-weight: 700;
          color: #f0f0f0;
          margin-bottom: 6px;
        }

        .action-desc {
          font-size: 13px;
          color: rgba(255,255,255,0.35);
          line-height: 1.5;
        }

        .shifts-section {
          margin-top: 48px;
        }

        .shifts-title {
          font-family: 'Syne', sans-serif;
          font-size: 20px;
          font-weight: 700;
          color: #f0f0f0;
          margin-bottom: 16px;
        }

        .shifts-empty {
          font-size: 14px;
          color: rgba(255,255,255,0.3);
        }

        .shift-card {
          background: rgba(255,255,255,0.03);
          border: 1px solid rgba(255,255,255,0.08);
          border-radius: 14px;
          padding: 20px 24px;
          margin-bottom: 12px;
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .shift-info h3 {
          font-family: 'Syne', sans-serif;
          font-size: 15px;
          font-weight: 700;
          color: #f0f0f0;
          margin-bottom: 4px;
        }

        .shift-info p {
          font-size: 13px;
          color: rgba(255,255,255,0.35);
          margin-bottom: 2px;
        }

        .signup-btn {
          padding: 8px 18px;
          background: rgba(99,180,220,0.1);
          border: 1px solid rgba(99,180,220,0.3);
          border-radius: 8px;
          color: #63b4dc;
          font-size: 13px;
          font-family: 'DM Sans', sans-serif;
          cursor: pointer;
          transition: background 0.2s, border-color 0.2s;
          white-space: nowrap;
        }

        .signup-btn:hover {
          background: rgba(99,180,220,0.2);
          border-color: rgba(99,180,220,0.5);
        }

        .message-banner {
          margin-top: 16px;
          padding: 12px 16px;
          background: rgba(99,180,220,0.08);
          border: 1px solid rgba(99,180,220,0.2);
          border-radius: 10px;
          font-size: 14px;
          color: #63b4dc;
        }
      `}</style>

      <div className="dash-root">
        <div className="topbar">
          <div className="topbar-brand">
            <div className="topbar-dot" />
            <span className="topbar-name">June Bug Center</span>
            <span className="topbar-role">Volunteer</span>
          </div>
          <button className="logout-btn" onClick={handleLogout}>Log out</button>
        </div>

        <div className="dash-body">
          <p className="page-eyebrow">Volunteer Dashboard</p>
          <h1 className="page-title">Welcome back.</h1>
          <p className="page-sub">Here's what you can do today.</p>

          <div className="action-grid">
            <div className="action-card" onClick={() => navigate('/profile')}>
              <div className="action-icon">👤</div>
              <div className="action-title">My Profile</div>
              <div className="action-desc">View your info and upcoming shifts.</div>
            </div>
            <div className="action-card" onClick={handleLogout}>
              <div className="action-icon">🚪</div>
              <div className="action-title">Log Out</div>
              <div className="action-desc">Sign out of your account.</div>
            </div>
          </div>

          <div className="shifts-section">
            <h2 className="shifts-title">Available Shifts</h2>
            {shifts.length === 0 && <p className="shifts-empty">No shifts available right now.</p>}
            {shifts.map(shift => (
              <div className="shift-card" key={shift.id}>
                <div className="shift-info">
                  <h3>{shift.title}</h3>
                  <p>Date: {shift.date}</p>
                  <p>Time: {shift.start_time} – {shift.end_time}</p>
                  <p>Slots available: {shift.slots_available}</p>
                </div>
                <button className="signup-btn" onClick={() => handleSignup(shift.id)}>Sign Up</button>
              </div>
            ))}
            {message && <p className="message-banner">{message}</p>}
          </div>
        </div>
      </div>
    </>
  )
}
