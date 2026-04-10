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
    // Step 1: create the auth account
    const { data, error } = await supabase.auth.signUp({ email, password })

    if (error || !data.user) {
      console.error(error)
      setMessage('Sign up failed: ' + (error?.message ?? 'Unknown error'))
      return
    }

    // Step 2: save to your profiles table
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
    <div>
      <input placeholder="Name" onChange={e => setName(e.target.value)} />
      <input placeholder="Email" onChange={e => setEmail(e.target.value)} />
      <input placeholder="Password" type="password" onChange={e => setPassword(e.target.value)} />
      <button onClick={handleSignup}>Sign Up</button>
      {message && <p>{message}</p>}
    </div>
  )
}