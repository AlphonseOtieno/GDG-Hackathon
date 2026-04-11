import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { useNavigate } from 'react-router-dom'

type Profile = {
  full_name: string
  email: string
  role: string
}

type Shift = {
  id: string
  title: string
  date: string
  start_time: string
  end_time: string
  slots_available: number
}

export default function StaffProfile() {
  const [profile, setProfile] = useState<Profile | null>(null)
  const [shifts, setShifts] = useState<Shift[]>([])
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()

  useEffect(() => {
    const load = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) { navigate('/login'); return }

      const { data: profileData } = await supabase
        .from('profiles')
        .select('full_name, email, role')
        .eq('id', user.id)
        .single()

      setProfile(profileData)

      const { data: shiftsData } = await supabase
        .from('shifts')
        .select('id, title, date, start_time, end_time, slots_available')
        .eq('created_by', user.id)
        .order('date', { ascending: true })

      setShifts(shiftsData ?? [])
      setLoading(false)
    }

    load()
  }, [navigate])

  const formatTime = (t: string) =>
    new Date(`1970-01-01T${t}`).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })

  const formatDate = (d: string) =>
    new Date(d).toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' })

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;600;700;800&family=DM+Sans:wght@300;400;500&display=swap');

        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

        .profile-root {
          min-height: 100vh;
          background: #0a0a0f;
          font-family: 'DM Sans', sans-serif;
          color: #f0f0f0;
          position: relative;
        }

        .profile-root::before {
          content: '';
          position: fixed;
          width: 600px; height: 600px;
          background: radial-gradient(circle, rgba(99,220,180,0.07) 0%, transparent 65%);
          bottom: -100px; right: -100px;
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
        }

        .back-btn {
          display: flex;
          align-items: center;
          gap: 6px;
          padding: 8px 16px;
          background: transparent;
          border: 1px solid rgba(255,255,255,0.12);
          border-radius: 8px;
          color: rgba(255,255,255,0.5);
          font-size: 13px;
          font-family: 'DM Sans', sans-serif;
          cursor: pointer;
          transition: border-color 0.2s, color 0.2s;
        }

        .back-btn:hover {
          border-color: rgba(255,255,255,0.3);
          color: rgba(255,255,255,0.8);
        }

        .profile-body {
          max-width: 580px;
          margin: 0 auto;
          padding: 48px 24px;
          display: flex;
          flex-direction: column;
          gap: 20px;
          position: relative;
          z-index: 1;
          animation: fadeUp 0.5s ease both;
        }

        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(16px); }
          to { opacity: 1; transform: translateY(0); }
        }

        .card {
          background: rgba(255,255,255,0.03);
          border: 1px solid rgba(255,255,255,0.08);
          border-radius: 20px;
          padding: 28px;
          backdrop-filter: blur(10px);
        }

        .profile-header {
          display: flex;
          align-items: center;
          gap: 16px;
        }

        .avatar {
          width: 54px; height: 54px;
          border-radius: 50%;
          background: rgba(99,220,180,0.12);
          border: 1px solid rgba(99,220,180,0.25);
          display: flex;
          align-items: center;
          justify-content: center;
          font-family: 'Syne', sans-serif;
          font-size: 20px;
          font-weight: 700;
          color: #63dcb4;
          flex-shrink: 0;
        }

        .profile-name {
          font-family: 'Syne', sans-serif;
          font-size: 20px;
          font-weight: 700;
          color: #f0f0f0;
          margin-bottom: 3px;
        }

        .profile-email {
          font-size: 13px;
          color: rgba(255,255,255,0.4);
        }

        .role-badge {
          margin-left: auto;
          font-size: 11px;
          font-weight: 600;
          letter-spacing: 1.5px;
          text-transform: uppercase;
          color: #63dcb4;
          background: rgba(99,220,180,0.1);
          border: 1px solid rgba(99,220,180,0.2);
          border-radius: 20px;
          padding: 4px 12px;
          flex-shrink: 0;
        }

        .card-title {
          font-family: 'Syne', sans-serif;
          font-size: 17px;
          font-weight: 700;
          color: #f0f0f0;
          margin-bottom: 20px;
        }

        .shifts-list {
          display: flex;
          flex-direction: column;
          gap: 10px;
        }

        .shift-item {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 14px 16px;
          border-radius: 12px;
          border: 1px solid rgba(255,255,255,0.07);
          background: rgba(255,255,255,0.02);
          transition: border-color 0.2s;
        }

        .shift-item:hover { border-color: rgba(99,220,180,0.2); }

        .shift-title {
          font-weight: 600;
          font-size: 14px;
          color: #f0f0f0;
          margin-bottom: 3px;
        }

        .shift-date {
          font-size: 12px;
          color: rgba(255,255,255,0.35);
        }

        .shift-right {
          text-align: right;
        }

        .shift-time {
          font-size: 12px;
          color: #63dcb4;
          font-weight: 500;
          white-space: nowrap;
          margin-bottom: 3px;
        }

        .shift-slots {
          font-size: 12px;
          color: rgba(255,255,255,0.3);
        }

        .empty-state {
          font-size: 14px;
          color: rgba(255,255,255,0.3);
          font-style: italic;
        }

        .loading-screen {
          min-height: 100vh;
          background: #0a0a0f;
          display: flex;
          align-items: center;
          justify-content: center;
          font-family: 'DM Sans', sans-serif;
          color: rgba(255,255,255,0.3);
          font-size: 14px;
        }
      `}</style>

      {loading ? (
        <div className="loading-screen">Loading…</div>
      ) : (
        <div className="profile-root">
          <div className="topbar">
            <div className="topbar-brand">
              <div className="topbar-dot" />
              <span className="topbar-name">June Bug Center</span>
            </div>
            <button className="back-btn" onClick={() => navigate('/staff')}>← Dashboard</button>
          </div>

          <div className="profile-body">
            <div className="card">
              <div className="profile-header">
                <div className="avatar">{profile?.full_name?.[0]?.toUpperCase() ?? '?'}</div>
                <div>
                  <div className="profile-name">{profile?.full_name}</div>
                  <div className="profile-email">{profile?.email}</div>
                </div>
                <span className="role-badge">{profile?.role}</span>
              </div>
            </div>

            <div className="card">
              <h2 className="card-title">Shifts I've Posted</h2>
              {shifts.length === 0 ? (
                <p className="empty-state">No shifts posted yet.</p>
              ) : (
                <div className="shifts-list">
                  {shifts.map(shift => (
                    <div key={shift.id} className="shift-item">
                      <div>
                        <div className="shift-title">{shift.title}</div>
                        <div className="shift-date">{formatDate(shift.date)}</div>
                      </div>
                      <div className="shift-right">
                        <div className="shift-time">
                          {formatTime(shift.start_time)} – {formatTime(shift.end_time)}
                        </div>
                        <div className="shift-slots">
                          {shift.slots_available} slot{shift.slots_available !== 1 ? 's' : ''} available
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  )
}
