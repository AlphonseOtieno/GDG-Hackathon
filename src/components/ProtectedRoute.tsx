import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { Navigate } from 'react-router-dom'

export default function ProtectedRoute({ children, requiredRole }: { 
  children: React.ReactNode, 
  requiredRole?: string 
}) {
  const [role, setRole] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const getRole = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) { setLoading(false); return }

      const { data: profile } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', user.id)
        .single()

      setRole(profile?.role ?? null)
      setLoading(false)
    }
    getRole()
  }, [])

  if (loading) return <p>Loading...</p>
  if (!role) return <Navigate to="/login" />
  if (requiredRole && role !== requiredRole) return <Navigate to="/login" />

  return <>{children}</>
}