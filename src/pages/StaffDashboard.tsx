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
      title,
      date,
      start_time: startTime,
      end_time: endTime,
      slots_available: slots,
      created_by: user?.id
    })

    if (error) {
      console.error(error)
      setMessage('Error posting shift')
    } else {
      setMessage('Shift posted successfully!')
      setTitle('')
      setDate('')
      setStartTime('')
      setEndTime('')
      setSlots(1)
    }
  }

  const handleLogout = async () => {
    await supabase.auth.signOut()
    navigate('/login')
  }

  return (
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
  )
}