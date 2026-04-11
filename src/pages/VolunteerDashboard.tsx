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
    <div>
      <h1>Volunteer Dashboard</h1>
      {message && <p>{message}</p>}

      <h2>Available Shifts</h2>
      {shifts.length === 0 && <p>No shifts available right now.</p>}
      {shifts.map(shift => (
        <div key={shift.id}>
          <h3>{shift.title}</h3>
          <p>Date: {shift.date}</p>
          <p>Time: {shift.start_time} - {shift.end_time}</p>
          <p>Slots available: {shift.slots_available}</p>
          <button onClick={() => handleSignup(shift.id)}>Sign Up</button>
        </div>
      ))}

      <button onClick={handleLogout}>Log Out</button>
    </div>
  )
}