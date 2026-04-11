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

  if (loading) return (
    <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <p style={{ color: 'var(--text)' }}>Loading…</p>
    </div>
  )

  return (
    <div style={{
      flex: 1,
      display: 'flex',
      alignItems: 'flex-start',
      justifyContent: 'center',
      padding: '40px 24px',
    }}>
      <div style={{ width: '100%', maxWidth: '560px', display: 'flex', flexDirection: 'column', gap: '20px' }}>

        {/* Profile card */}
        <div style={{
          background: 'var(--bg)',
          border: '1px solid var(--border)',
          borderRadius: '16px',
          padding: '28px',
          boxShadow: 'var(--shadow)',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <div style={{
              width: '52px',
              height: '52px',
              borderRadius: '50%',
              background: 'var(--accent-bg)',
              border: '1px solid var(--accent-border)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '20px',
              fontWeight: 600,
              color: 'var(--accent)',
              flexShrink: 0,
            }}>
              {profile?.full_name?.[0]?.toUpperCase() ?? '?'}
            </div>
            <div>
              <h2 style={{ margin: '0 0 2px' }}>{profile?.full_name}</h2>
              <p style={{ color: 'var(--text)', fontSize: '14px', margin: 0 }}>{profile?.email}</p>
            </div>
            <span style={{
              marginLeft: 'auto',
              fontSize: '12px',
              fontWeight: 600,
              textTransform: 'uppercase',
              letterSpacing: '0.5px',
              color: 'var(--accent)',
              background: 'var(--accent-bg)',
              border: '1px solid var(--accent-border)',
              borderRadius: '6px',
              padding: '4px 10px',
            }}>
              {profile?.role}
            </span>
          </div>
        </div>

        {/* Posted shifts */}
        <div style={{
          background: 'var(--bg)',
          border: '1px solid var(--border)',
          borderRadius: '16px',
          padding: '28px',
          boxShadow: 'var(--shadow)',
        }}>
          <h2 style={{ margin: '0 0 20px' }}>Shifts I've Posted</h2>

          {shifts.length === 0 ? (
            <p style={{ color: 'var(--text)', fontSize: '15px', margin: 0 }}>No shifts posted yet.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {shifts.map(shift => (
                <div key={shift.id} style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '14px 16px',
                  borderRadius: '10px',
                  border: '1px solid var(--border)',
                  background: 'var(--code-bg)',
                }}>
                  <div>
                    <p style={{ margin: '0 0 4px', fontWeight: 600, color: 'var(--text-h)', fontSize: '15px' }}>
                      {shift.title}
                    </p>
                    <p style={{ margin: 0, color: 'var(--text)', fontSize: '13px' }}>
                      {formatDate(shift.date)}
                    </p>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <p style={{ margin: '0 0 4px', fontSize: '13px', color: 'var(--accent)', fontWeight: 500, whiteSpace: 'nowrap' }}>
                      {formatTime(shift.start_time)} – {formatTime(shift.end_time)}
                    </p>
                    <p style={{ margin: 0, fontSize: '12px', color: 'var(--text)' }}>
                      {shift.slots_available} slot{shift.slots_available !== 1 ? 's' : ''} available
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <button
          onClick={() => navigate('/staff')}
          style={{
            padding: '10px',
            borderRadius: '8px',
            border: '1px solid var(--border)',
            background: 'transparent',
            color: 'var(--text-h)',
            fontSize: '14px',
            cursor: 'pointer',
            fontFamily: 'var(--sans)',
          }}
        >
          ← Back to Dashboard
        </button>
      </div>
    </div>
  )
}
