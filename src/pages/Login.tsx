import { useState } from 'react'
import { supabase } from '../lib/supabase'
import { useNavigate } from 'react-router-dom'

export default function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const navigate = useNavigate()

  const handleLogin = async () => {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    })

    if (error) {
      console.error(error)
      alert('Login failed: ' + error.message)
      return
    }

    // fetch their role from profiles table
    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', data.user.id)
      .single()

    if (profileError || !profile) {
      alert('Login failed: profile not found. Please contact support.')
      return
    }

    // redirect based on role
    if (profile.role === 'staff') {
      navigate('/staff')
    } else {
      navigate('/volunteer')
    }
  }

  return (
    <div>
      <h2>Login</h2>
      <input
        placeholder="Email"
        onChange={e => setEmail(e.target.value)}
      />
      <input
        placeholder="Password"
        type="password"
        onChange={e => setPassword(e.target.value)}
      />
      <button onClick={handleLogin}>Log In</button>
      <p>Don't have an account? <a href="/signup">Sign up</a></p>
    </div>
  )
}