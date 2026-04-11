import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { ShiftCard } from '../components/ShiftCard';

export const VolunteerDashboard = () => {
  const [shifts, setShifts] = useState([]);
  const [mySignups, setMySignups] = useState<string[]>([]); 
  const [userId, setUserId] = useState('');

  useEffect(() => {
    const load = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;
      setUserId(user.id);

      // Load all available shifts
      const { data: shiftData } = await supabase
        .from('shifts')
        .select('*')
        .order('start_time', { ascending: true });

      // Load this volunteer's existing signups
      const { data: signupData } = await supabase
        .from('shift_signups')
        .select('shift_id')
        .eq('volunteer_id', user.id);

      setShifts(shiftData || []);
      setMySignups(signupData?.map(s => s.shift_id) || []);
    };

    load();
  }, []);

  return (
    <div className="p-6 max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold mb-6">Available Shifts</h1>
      <div className="flex flex-col gap-4">
        {shifts.map(shift => (
          <ShiftCard
            key={shift.id}
            shift={shift}
            volunteerId={userId}
            alreadySignedUp={mySignups.includes(shift.id)}
          />
        ))}
        {shifts.length === 0 && (
          <p className="text-gray-400 text-sm">No shifts posted yet.</p>
        )}
      </div>
    </div>
  );
};