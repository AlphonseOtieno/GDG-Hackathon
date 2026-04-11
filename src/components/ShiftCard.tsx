import { useState } from 'react';
import { supabase } from '../lib/supabaseClient';
import { initGoogleAuth, addShiftToCalendar } from '../lib/googleCalendar';

interface Shift {
  id: string;
  department: string;
  start_time: string;
  end_time: string;
  shift_duration_hours: number;
}

interface Props {
  shift: Shift;
  volunteerId: string;
  alreadySignedUp: boolean;
}

export const ShiftCard = ({ shift, volunteerId, alreadySignedUp }: Props) => {
  const [status, setStatus] = useState<'idle' | 'loading' | 'done' | 'error'>(
    alreadySignedUp ? 'done' : 'idle'
  );
  const [calendarAdded, setCalendarAdded] = useState(false);

  const handleSignUp = async () => {
    setStatus('loading');

    // 1. Write to Supabase
    const { error } = await supabase
      .from('shift_signups')
      .insert({ shift_id: shift.id, volunteer_id: volunteerId });

    if (error) {
      setStatus('error');
      return;
    }

    setStatus('done');

    // 2. Offer Google Calendar (non-blocking)
    try {
      const accessToken = await initGoogleAuth();
      await addShiftToCalendar(shift, accessToken);
      setCalendarAdded(true);
    } catch {
      // Calendar is optional — don't fail the signup if it errors
    }
  };

  return (
    <div className="border rounded-xl p-4 flex flex-col gap-2 bg-white shadow-sm">
      <h3 className="font-semibold text-lg">{shift.department}</h3>
      <p className="text-sm text-gray-500">
        {new Date(shift.start_time).toLocaleString()} · {shift.shift_duration_hours}h
      </p>

      {status === 'idle' && (
        <button
          onClick={handleSignUp}
          className="mt-2 bg-green-600 text-white rounded-lg px-4 py-2 text-sm hover:bg-green-700"
        >
          Sign Up
        </button>
      )}
      {status === 'loading' && <p className="text-sm text-gray-400">Signing up...</p>}
      {status === 'done' && (
        <div className="flex flex-col gap-1">
          <p className="text-sm text-green-600 font-medium">✓ Signed up</p>
          {calendarAdded && (
            <p className="text-xs text-blue-500">📅 Added to Google Calendar</p>
          )}
        </div>
      )}
      {status === 'error' && (
        <p className="text-sm text-red-500">Something went wrong. Try again.</p>
      )}
    </div>
  );
};