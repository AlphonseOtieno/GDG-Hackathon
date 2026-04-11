declare const google: any;
const SCOPES = 'https://www.googleapis.com/auth/calendar.events';

export const initGoogleAuth = (): Promise<string> => {
  return new Promise((resolve, reject) => {
    // Guard: GSI script is async — may not be ready yet
    if (typeof google === 'undefined' || !google?.accounts?.oauth2) {
      reject(new Error('Google Identity Services not loaded yet. Please try again.'));
      return;
    }
    const client = google.accounts.oauth2.initTokenClient({
      client_id: import.meta.env.VITE_GOOGLE_CLIENT_ID,
      scope: SCOPES,
      callback: (response: { error?: string; access_token?: string }) => {
        if (response.error) reject(new Error(response.error));
        else if (response.access_token) resolve(response.access_token);
        else reject(new Error('No access token returned'));
      },
    });
    client.requestAccessToken();
  });
};

export const addShiftToCalendar = async (
  shift: {
    title: string;
    date: string;       // "YYYY-MM-DD"
    start_time: string; // "HH:MM"
    end_time: string;   // "HH:MM"
  },
  accessToken: string
): Promise<void> => {
  const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;

  // Normalize time to HH:MM:SS — DB returns "HH:MM:SS", UI may pass "HH:MM"
  const toISO = (t: string) => t.length === 5 ? `${t}:00` : t.slice(0, 8);

  const event = {
    summary: `Volunteer Shift – ${shift.title}`,
    start: {
      dateTime: `${shift.date}T${toISO(shift.start_time)}`,
      timeZone,
    },
    end: {
      dateTime: `${shift.date}T${toISO(shift.end_time)}`,
      timeZone,
    },
    reminders: {
      useDefault: false,
      overrides: [
        { method: 'email', minutes: 1440 }, // 24hr email
        { method: 'popup', minutes: 60 },   // 1hr popup
        { method: 'popup', minutes: 15 },   // 15min popup
      ],
    },
  };

  const res = await fetch(
    'https://www.googleapis.com/calendar/v3/calendars/primary/events',
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(event),
    }
  );

  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body?.error?.message || `Calendar API error: ${res.status}`);
  }
};
