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

export const VolunteerDashboard = () => {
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
        .from('signups')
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

        .vol-root {
          min-height: 100vh;
          background: #0a0a0f;
          font-family: 'DM Sans', sans-serif;
          color: #f0f0f0;
          position: relative;
          overflow-x: hidden;
        }

        .vol-root::before {
          content: '';
          position: fixed;
          width: 700px; height: 700px;
          background: radial-gradient(circle, rgba(99,180,220,0.07) 0%, transparent 65%);
          top: -200px; left: -200px;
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
          animation: vol-pulse 2s ease infinite;
        }

        @keyframes vol-pulse {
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

        .topbar-actions {
          display: flex;
          gap: 8px;
        }

        .topbar-btn {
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

        .topbar-btn:hover {
          border-color: rgba(255,255,255,0.3);
          color: rgba(255,255,255,0.8);
        }

        .vol-body {
          max-width: 680px;
          margin: 0 auto;
          padding: 56px 24px;
          position: relative;
          z-index: 1;
          animation: vol-fadeUp 0.5s ease both;
        }

        @keyframes vol-fadeUp {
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

        .shifts-list {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }

        .empty-state {
          font-size: 14px;
          color: rgba(255,255,255,0.25);
          text-align: center;
          padding: 40px 0;
        }
      `}</style>

      <div className="vol-root">
        <div className="topbar">
          <div className="topbar-brand">
            <div className="topbar-dot" />
            <span className="topbar-name">June Bug Center</span>
            <span className="topbar-role">Volunteer</span>
          </div>
          <div className="topbar-actions">
            <button className="topbar-btn" onClick={() => navigate('/profile')}>Profile</button>
            <button className="topbar-btn" onClick={handleLogout}>Log out</button>
          </div>
        </div>

        <div className="vol-body">
          <p className="page-eyebrow">Volunteer Dashboard</p>
          <h1 className="page-title">Available Shifts</h1>
          <p className="page-sub">Sign up for open time slots at June Bug Center.</p>

          <div className="shifts-list">
            {shifts.map(shift => (
              <ShiftCard
                key={shift.id}
                shift={shift}
                volunteerId={userId}
                alreadySignedUp={mySignups.includes(shift.id)}
              />
            ))}
            {shifts.length === 0 && (
              <p className="empty-state">No shifts posted yet.</p>
            )}
          </div>
        </div>
      </div>
    </>
  );
};
