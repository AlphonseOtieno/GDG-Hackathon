import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { ShiftCard } from '../components/ShiftCard';
import { useNavigate } from 'react-router-dom';

interface Shift {
  id: string;
  title: string;
  date: string;
  start_time: string;
  end_time: string;
  slots_available: number;
}

export default function VolunteerDashboard() {
  const [shifts, setShifts] = useState<Shift[]>([]);
  const [mySignups, setMySignups] = useState<string[]>([]);
  const [userId, setUserId] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const load = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;
      setUserId(user.id);

      
      const { data: shiftData } = await supabase
        .from('shifts')
        .select('*')
        .order('date', { ascending: true });

      
      const { data: signupData } = await supabase
        .from('shift_signups')
        .select('shift_id')
        .eq('volunteer_id', user.id);

      setShifts(shiftData || []);
      setMySignups(signupData?.map(s => s.shift_id) || []);
    };

    load();
  }, []);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate('/login');
  };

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
          padding: 48px 24px;
          position: relative;
          overflow: hidden;
        }

        .dash-root::before {
          content: '';
          position: absolute;
          width: 600px; height: 600px;
          background: radial-gradient(circle, rgba(99,220,180,0.08) 0%, transparent 70%);
          top: -100px; right: -100px;
          pointer-events: none;
        }

        .dash-inner {
          max-width: 600px;
          margin: 0 auto;
          position: relative;
          z-index: 1;
        }

        .dash-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 32px;
        }

        .dash-title {
          font-family: 'Syne', sans-serif;
          font-size: 32px;
          font-weight: 800;
          color: #f0f0f0;
        }

        .dash-badge {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          font-size: 11px;
          font-weight: 600;
          letter-spacing: 2px;
          text-transform: uppercase;
          color: #63dcb4;
          margin-bottom: 4px;
        }

        .dash-badge::before {
          content: '';
          width: 6px; height: 6px;
          border-radius: 50%;
          background: #63dcb4;
          animation: pulse 2s ease infinite;
        }

        @keyframes pulse {
          0%, 100% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.5; transform: scale(0.8); }
        }

        .logout-btn {
          padding: 8px 18px;
          background: transparent;
          border: 1px solid rgba(255,255,255,0.12);
          border-radius: 10px;
          color: rgba(255,255,255,0.4);
          cursor: pointer;
          font-size: 13px;
          font-family: 'DM Sans', sans-serif;
          transition: border-color 0.2s, color 0.2s;
        }

        .logout-btn:hover {
          border-color: rgba(255,255,255,0.25);
          color: rgba(255,255,255,0.7);
        }

        .shifts-list {
          display: flex;
          flex-direction: column;
          gap: 16px;
        }

        .empty-msg {
          color: rgba(255,255,255,0.3);
          font-size: 14px;
          text-align: center;
          padding: 40px 0;
        }
      `}</style>

      <div className="dash-root">
        <div className="dash-inner">
          <div className="dash-header">
            <div>
              <div className="dash-badge">June Bug Center</div>
              <h1 className="dash-title">Available Shifts</h1>
            </div>
            <button className="logout-btn" onClick={handleLogout}>Log Out</button>
          </div>

          <div className="shifts-list">
            {shifts.length === 0 && (
              <p className="empty-msg">No shifts posted yet.</p>
            )}
            {shifts.map(shift => (
              <ShiftCard
                key={shift.id}
                shift={shift}
                volunteerId={userId}
                alreadySignedUp={mySignups.includes(shift.id)}
              />
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
