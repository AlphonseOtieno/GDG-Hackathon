import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import { useNavigate } from 'react-router-dom'

interface PostedShift {
  id: string
  title: string
  date: string
  startTime: string
  endTime: string
  volunteersNeeded: number
  volunteersSignedUp: string[]
}

interface EditDraft {
  title: string
  date: string
  startTime: string
  endTime: string
  volunteersNeeded: number
}

// TODO: wire up real email/in-app notifications once a notification system exists
function notifyVolunteers(shift: PostedShift, reason: 'shift_cancelled' | 'shift_updated') {
  console.log('[notifyVolunteers]', { shiftId: shift.id, reason, volunteers: shift.volunteersSignedUp })
}

export default function StaffDashboard() {
  const [title, setTitle] = useState('')
  const [date, setDate] = useState('')
  const [startTime, setStartTime] = useState('')
  const [endTime, setEndTime] = useState('')
  const [slots, setSlots] = useState(1)
  const [message, setMessage] = useState('')

  const [postedShifts, setPostedShifts] = useState<PostedShift[]>([])
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editDraft, setEditDraft] = useState<EditDraft>({
    title: '', date: '', startTime: '', endTime: '', volunteersNeeded: 1,
  })
  const [confirmCancelId, setConfirmCancelId] = useState<string | null>(null)

  const navigate = useNavigate()

  useEffect(() => { loadShifts() }, [])

  const loadShifts = async () => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    const { data: shiftData } = await supabase
      .from('shifts')
      .select('*')
      .eq('created_by', user.id)
      .order('date', { ascending: true })

    if (!shiftData) return

    const { data: signupData } = await supabase
      .from('shift_signups')
      .select('shift_id, volunteer_id')

    setPostedShifts(shiftData.map(s => ({
      id: s.id,
      title: s.title,
      date: s.date,
      startTime: s.start_time,
      endTime: s.end_time,
      volunteersNeeded: s.slots_available,
      volunteersSignedUp: (signupData || [])
        .filter(su => su.shift_id === s.id)
        .map(su => su.volunteer_id),
    })))
  }

  const handlePostShift = async () => {
    const { data: { user } } = await supabase.auth.getUser()
    const { data, error } = await supabase.from('shifts').insert({
      title, date,
      start_time: startTime,
      end_time: endTime,
      slots_available: slots,
      created_by: user?.id,
    }).select().single()

    if (error) {
      setMessage('error:Error posting shift')
    } else {
      setMessage('success:Shift posted successfully!')
      setTitle(''); setDate(''); setStartTime(''); setEndTime(''); setSlots(1)
      setPostedShifts(prev => [...prev, {
        id: data.id,
        title: data.title,
        date: data.date,
        startTime: data.start_time,
        endTime: data.end_time,
        volunteersNeeded: data.slots_available,
        volunteersSignedUp: [],
      }])
    }
  }

  const handleStartEdit = (shift: PostedShift) => {
    setConfirmCancelId(null)
    setEditingId(shift.id)
    setEditDraft({
      title: shift.title,
      date: shift.date,
      startTime: shift.startTime,
      endTime: shift.endTime,
      volunteersNeeded: shift.volunteersNeeded,
    })
  }

  const handleSaveEdit = async (shift: PostedShift) => {
    const { error } = await supabase.from('shifts').update({
      title: editDraft.title,
      date: editDraft.date,
      start_time: editDraft.startTime,
      end_time: editDraft.endTime,
      slots_available: editDraft.volunteersNeeded,
    }).eq('id', shift.id)

    if (error) { console.error(error); return }

    const updated: PostedShift = { ...shift, ...editDraft }
    setPostedShifts(prev => prev.map(s => s.id === shift.id ? updated : s))
    setEditingId(null)

    const timeChanged =
      editDraft.date !== shift.date ||
      editDraft.startTime !== shift.startTime ||
      editDraft.endTime !== shift.endTime

    if (timeChanged && shift.volunteersSignedUp.length > 0) {
      notifyVolunteers(updated, 'shift_updated')
    }
  }

  const handleConfirmCancel = async (shift: PostedShift) => {
    const { error } = await supabase.from('shifts').delete().eq('id', shift.id)
    if (error) { console.error(error); return }

    if (shift.volunteersSignedUp.length > 0) {
      notifyVolunteers(shift, 'shift_cancelled')
    }

    setPostedShifts(prev => prev.filter(s => s.id !== shift.id))
    setConfirmCancelId(null)
  }

  const handleLogout = async () => {
    await supabase.auth.signOut()
    navigate('/login')
  }

  const isError = message.startsWith('error:')
  const displayMsg = message.replace(/^(error|success):/, '')

  const formatTime = (t: string) => {
    if (!t) return ''
    const [h, m] = t.split(':')
    const hour = parseInt(h)
    const ampm = hour >= 12 ? 'PM' : 'AM'
    return `${hour % 12 || 12}:${m} ${ampm}`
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

        /* ── Posted Shifts section ── */

        .shifts-section {
          margin-top: 40px;
        }

        .section-eyebrow {
          font-size: 11px;
          font-weight: 600;
          letter-spacing: 2.5px;
          text-transform: uppercase;
          color: rgba(255,255,255,0.3);
          margin-bottom: 16px;
        }

        .shifts-list {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }

        .shift-card {
          background: rgba(255,255,255,0.03);
          border: 1px solid rgba(255,255,255,0.08);
          border-radius: 16px;
          padding: 22px 24px;
          transition: border-color 0.2s, background 0.2s;
        }

        .shift-card.confirming {
          background: rgba(220,99,99,0.07);
          border-color: rgba(220,99,99,0.25);
        }

        .shift-card-header {
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          gap: 12px;
          margin-bottom: 10px;
        }

        .shift-title {
          font-family: 'Syne', sans-serif;
          font-size: 16px;
          font-weight: 700;
          color: #f0f0f0;
          line-height: 1.2;
        }

        .shift-badge {
          flex-shrink: 0;
          font-size: 11px;
          font-weight: 600;
          letter-spacing: 0.5px;
          border-radius: 20px;
          padding: 3px 10px;
          white-space: nowrap;
        }

        .shift-badge.green {
          color: #63dcb4;
          background: rgba(99,220,180,0.1);
          border: 1px solid rgba(99,220,180,0.2);
        }

        .shift-badge.yellow {
          color: #f0c060;
          background: rgba(240,192,96,0.1);
          border: 1px solid rgba(240,192,96,0.25);
        }

        .shift-badge.red {
          color: #dc6363;
          background: rgba(220,99,99,0.12);
          border: 1px solid rgba(220,99,99,0.25);
        }

        .shift-meta {
          font-size: 13px;
          color: rgba(255,255,255,0.4);
          margin-bottom: 12px;
        }

        .shift-pips {
          display: flex;
          gap: 5px;
          margin-bottom: 16px;
          flex-wrap: wrap;
        }

        .pip {
          width: 8px; height: 8px;
          border-radius: 50%;
        }

        .pip.filled { background: #63dcb4; }
        .pip.empty {
          background: transparent;
          border: 1px solid rgba(255,255,255,0.2);
        }

        .shift-actions {
          display: flex;
          gap: 8px;
        }

        .edit-btn {
          padding: 8px 16px;
          background: rgba(99,220,180,0.1);
          border: 1px solid rgba(99,220,180,0.2);
          border-radius: 8px;
          color: #63dcb4;
          font-size: 13px;
          font-family: 'DM Sans', sans-serif;
          font-weight: 500;
          cursor: pointer;
          transition: background 0.15s, border-color 0.15s;
        }

        .edit-btn:hover {
          background: rgba(99,220,180,0.18);
          border-color: rgba(99,220,180,0.35);
        }

        .cancel-shift-btn {
          padding: 8px 16px;
          background: transparent;
          border: 1px solid rgba(220,99,99,0.25);
          border-radius: 8px;
          color: rgba(220,99,99,0.7);
          font-size: 13px;
          font-family: 'DM Sans', sans-serif;
          font-weight: 500;
          cursor: pointer;
          transition: background 0.15s, border-color 0.15s, color 0.15s;
        }

        .cancel-shift-btn:hover {
          background: rgba(220,99,99,0.08);
          border-color: rgba(220,99,99,0.45);
          color: #dc6363;
        }

        .confirm-row {
          display: flex;
          align-items: center;
          gap: 10px;
          flex-wrap: wrap;
        }

        .confirm-text {
          font-size: 13px;
          color: rgba(220,99,99,0.9);
          font-weight: 500;
          flex: 1;
          min-width: 140px;
        }

        .yes-cancel-btn {
          padding: 8px 16px;
          background: rgba(220,99,99,0.15);
          border: 1px solid rgba(220,99,99,0.35);
          border-radius: 8px;
          color: #dc6363;
          font-size: 13px;
          font-family: 'DM Sans', sans-serif;
          font-weight: 600;
          cursor: pointer;
          transition: background 0.15s;
        }

        .yes-cancel-btn:hover { background: rgba(220,99,99,0.25); }

        .keep-btn {
          padding: 8px 16px;
          background: transparent;
          border: 1px solid rgba(255,255,255,0.1);
          border-radius: 8px;
          color: rgba(255,255,255,0.5);
          font-size: 13px;
          font-family: 'DM Sans', sans-serif;
          font-weight: 500;
          cursor: pointer;
          transition: border-color 0.15s, color 0.15s;
        }

        .keep-btn:hover {
          border-color: rgba(255,255,255,0.25);
          color: rgba(255,255,255,0.8);
        }

        .inline-edit {
          margin-top: 18px;
          padding-top: 18px;
          border-top: 1px solid rgba(255,255,255,0.07);
        }

        .inline-edit .form-grid { gap: 14px; }

        .inline-edit-actions {
          display: flex;
          gap: 8px;
          margin-top: 16px;
        }

        .save-btn {
          padding: 9px 20px;
          background: #63dcb4;
          color: #0a0a0f;
          border: none;
          border-radius: 8px;
          font-size: 13px;
          font-weight: 700;
          font-family: 'Syne', sans-serif;
          cursor: pointer;
          transition: transform 0.15s, box-shadow 0.15s;
        }

        .save-btn:hover {
          transform: translateY(-1px);
          box-shadow: 0 4px 14px rgba(99,220,180,0.3);
        }

        .discard-btn {
          padding: 9px 18px;
          background: transparent;
          border: 1px solid rgba(255,255,255,0.1);
          border-radius: 8px;
          color: rgba(255,255,255,0.45);
          font-size: 13px;
          font-family: 'DM Sans', sans-serif;
          cursor: pointer;
          transition: border-color 0.15s, color 0.15s;
        }

        .discard-btn:hover {
          border-color: rgba(255,255,255,0.25);
          color: rgba(255,255,255,0.75);
        }

        .no-shifts {
          font-size: 14px;
          color: rgba(255,255,255,0.2);
          text-align: center;
          padding: 32px 0;
        }
      `}</style>

      <div className="dash-root">
        <div className="topbar">
          <div className="topbar-brand">
            <div className="topbar-dot" />
            <span className="topbar-name">June Bug Center</span>
            <span className="topbar-role">Staff</span>
          </div>
          <div style={{ display: 'flex', gap: '8px' }}>
            <button className="logout-btn" onClick={() => navigate('/staff/profile')}>Profile</button>
            <button className="logout-btn" onClick={handleLogout}>Log out</button>
          </div>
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
                <input className="form-input" placeholder="e.g. Reception Desk" value={title} onChange={e => setTitle(e.target.value)} />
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

          {/* ── Posted Shifts ── */}
          <div className="shifts-section">
            <p className="section-eyebrow">Posted Shifts</p>
            <div className="shifts-list">
              {postedShifts.length === 0 && (
                <p className="no-shifts">No shifts posted yet.</p>
              )}
              {postedShifts.map(shift => {
                const filled = shift.volunteersSignedUp.length
                const needed = shift.volunteersNeeded
                const isFull = filled >= needed
                const isConfirming = confirmCancelId === shift.id
                const isEditing = editingId === shift.id

                const badgeClass = isFull ? 'red' : filled > 0 ? 'yellow' : 'green'
                const badgeText = isFull ? 'Full' : `${filled} of ${needed} filled`

                return (
                  <div
                    key={shift.id}
                    className={`shift-card${isConfirming ? ' confirming' : ''}`}
                  >
                    <div className="shift-card-header">
                      <span className="shift-title">{shift.title}</span>
                      <span className={`shift-badge ${badgeClass}`}>{badgeText}</span>
                    </div>

                    <p className="shift-meta">
                      {shift.date} &nbsp;·&nbsp; {formatTime(shift.startTime)} – {formatTime(shift.endTime)}
                    </p>

                    <div className="shift-pips">
                      {Array.from({ length: needed }).map((_, i) => (
                        <span key={i} className={`pip ${i < filled ? 'filled' : 'empty'}`} />
                      ))}
                    </div>

                    {!isEditing && !isConfirming && (
                      <div className="shift-actions">
                        <button className="edit-btn" onClick={() => handleStartEdit(shift)}>Edit</button>
                        <button className="cancel-shift-btn" onClick={() => { setEditingId(null); setConfirmCancelId(shift.id) }}>
                          Cancel shift
                        </button>
                      </div>
                    )}

                    {isConfirming && (
                      <div className="confirm-row">
                        <span className="confirm-text">Cancel this shift?</span>
                        <button className="yes-cancel-btn" onClick={() => handleConfirmCancel(shift)}>Yes, cancel</button>
                        <button className="keep-btn" onClick={() => setConfirmCancelId(null)}>Keep it</button>
                      </div>
                    )}

                    {isEditing && (
                      <div className="inline-edit">
                        <div className="form-grid">
                          <div>
                            <label className="field-label">Shift Title</label>
                            <input
                              className="form-input"
                              value={editDraft.title}
                              onChange={e => setEditDraft(d => ({ ...d, title: e.target.value }))}
                            />
                          </div>
                          <div className="form-row">
                            <div>
                              <label className="field-label">Date</label>
                              <input
                                className="form-input"
                                type="date"
                                value={editDraft.date}
                                onChange={e => setEditDraft(d => ({ ...d, date: e.target.value }))}
                              />
                            </div>
                            <div>
                              <label className="field-label">Volunteers Needed</label>
                              <input
                                className="form-input"
                                type="number"
                                min={1}
                                value={editDraft.volunteersNeeded}
                                onChange={e => setEditDraft(d => ({ ...d, volunteersNeeded: Number(e.target.value) }))}
                              />
                            </div>
                          </div>
                          <div className="form-row">
                            <div>
                              <label className="field-label">Start Time</label>
                              <input
                                className="form-input"
                                type="time"
                                value={editDraft.startTime}
                                onChange={e => setEditDraft(d => ({ ...d, startTime: e.target.value }))}
                              />
                            </div>
                            <div>
                              <label className="field-label">End Time</label>
                              <input
                                className="form-input"
                                type="time"
                                value={editDraft.endTime}
                                onChange={e => setEditDraft(d => ({ ...d, endTime: e.target.value }))}
                              />
                            </div>
                          </div>
                        </div>
                        <div className="inline-edit-actions">
                          <button className="save-btn" onClick={() => handleSaveEdit(shift)}>Save changes</button>
                          <button className="discard-btn" onClick={() => setEditingId(null)}>Discard</button>
                        </div>
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
