import { useState } from 'react';
import { supabase } from '../lib/supabase';
import { initGoogleAuth, addShiftToCalendar } from '../lib/googleCalendar';

interface Shift {
  id: string;
  title: string;
  date: string;
  start_time: string;
  end_time: string;
  slots_available: number;
}

interface Props {
  shift: Shift;
  volunteerId: string;
  alreadySignedUp: boolean;
}

export const ShiftCard = ({ shift, volunteerId, alreadySignedUp }: Props) => {
  const [status, setStatus] = useState<'idle' | 'loading' | 'done' | 'error' | 'duplicate'>(
    alreadySignedUp ? 'done' : 'idle'
  );
  const [calendarStatus, setCalendarStatus] = useState<'none' | 'adding' | 'added' | 'failed'>('none');
  const [calendarError, setCalendarError] = useState('');
  const [slotsLeft, setSlotsLeft] = useState(shift.slots_available);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSignUp = async () => {
    if (!volunteerId) {
      setErrorMsg('Not logged in. Please refresh and try again.');
      setStatus('error');
      return;
    }
    setStatus('loading');
    setErrorMsg('');

    const { error } = await supabase
      .from('signups')
      .insert({ shift_id: shift.id, volunteer_id: volunteerId });

    if (error) {
      console.error(error);
      setStatus(error.code === '23505' ? 'duplicate' : 'error');
      if (error.code !== '23505') setErrorMsg(error.message);
      return;
    }

    setStatus('done');
    setSlotsLeft(prev => Math.max(0, prev - 1));

    // Signup succeeded — try to add to Google Calendar
    setCalendarStatus('adding');
    try {
      const accessToken = await initGoogleAuth();
      await addShiftToCalendar(shift, accessToken);
      setCalendarStatus('added');
    } catch (calErr) {
      const msg = calErr instanceof Error ? calErr.message : String(calErr);
      console.warn('Google Calendar not added:', calErr);
      setCalendarError(msg);
      setCalendarStatus('failed');
    }
  };

  return (
    <>
      <style>{`
        .shift-card {
          background: rgba(255,255,255,0.03);
          border: 1px solid rgba(255,255,255,0.08);
          border-radius: 16px;
          padding: 20px 24px;
          display: flex;
          flex-direction: column;
          gap: 6px;
          animation: fadeUp 0.4s ease both;
        }

        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }

        .shift-title {
          font-family: 'Syne', sans-serif;
          font-size: 17px;
          font-weight: 700;
          color: #f0f0f0;
          margin: 0;
        }

        .shift-meta {
          font-size: 13px;
          color: rgba(255,255,255,0.4);
          margin: 0;
        }

        .shift-slots {
          font-size: 12px;
          color: rgba(99,220,180,0.7);
          margin: 0;
          font-weight: 500;
        }

        .signup-btn {
          margin-top: 10px;
          padding: 10px 18px;
          background: #63dcb4;
          color: #0a0a0f;
          border: none;
          border-radius: 10px;
          font-weight: 700;
          font-size: 14px;
          font-family: 'Syne', sans-serif;
          cursor: pointer;
          align-self: flex-start;
          transition: transform 0.15s, box-shadow 0.15s;
        }

        .signup-btn:hover {
          transform: translateY(-1px);
          box-shadow: 0 6px 20px rgba(99,220,180,0.3);
        }

        .signup-btn:active { transform: translateY(0); }

        .shift-status-loading { font-size: 13px; color: rgba(255,255,255,0.3); margin-top: 8px; }
        .shift-status-done { font-size: 13px; color: #63dcb4; font-weight: 500; margin-top: 8px; }
        .shift-status-error { font-size: 13px; color: #dc6363; margin-top: 8px; }
        .cal-status { font-size: 12px; margin-top: 4px; }
        .cal-status-adding { color: rgba(255,255,255,0.3); }
        .cal-status-added { color: rgba(99,220,180,0.7); }
        .cal-status-failed { color: #dc9063; }
      `}</style>

      <div className="shift-card">
        <h3 className="shift-title">{shift.title}</h3>
        <p className="shift-meta">{shift.date} · {shift.start_time} – {shift.end_time}</p>
        <p className="shift-slots">{slotsLeft} slot{slotsLeft !== 1 ? 's' : ''} available</p>

        {status === 'idle' && slotsLeft > 0 && (
          <button className="signup-btn" onClick={handleSignUp}>Sign Up</button>
        )}
        {status === 'idle' && slotsLeft <= 0 && (
          <p className="shift-status-error">No slots remaining</p>
        )}
        {status === 'loading' && <p className="shift-status-loading">Signing up...</p>}
        {status === 'done' && <p className="shift-status-done">✓ Signed up</p>}
        {status === 'duplicate' && <p className="shift-status-done">✓ You're already signed up</p>}
        {status === 'error' && <p className="shift-status-error">{errorMsg || 'Something went wrong. Try again.'}</p>}
        {calendarStatus === 'adding' && <p className="cal-status cal-status-adding">Adding to Google Calendar...</p>}
        {calendarStatus === 'added' && <p className="cal-status cal-status-added">📅 Added to Google Calendar</p>}
        {calendarStatus === 'failed' && <p className="cal-status cal-status-failed">⚠ Could not add to Google Calendar: {calendarError}</p>}
      </div>
    </>
  );
};
