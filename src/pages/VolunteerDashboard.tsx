import { supabase } from '../lib/supabase'
import { useNavigate } from 'react-router-dom'

export default function VolunteerDashboard() {
  const navigate = useNavigate()

  const handleLogout = async () => {
    await supabase.auth.signOut()
    navigate('/login')
  }

  return (
    <div>
      <h1>Volunteer Dashboard</h1>
      <p>Welcome, volunteer!</p>
      <button onClick={() => navigate('/profile')}>My Profile</button>
      <button onClick={handleLogout}>Log Out</button>
    </div>
  )
}