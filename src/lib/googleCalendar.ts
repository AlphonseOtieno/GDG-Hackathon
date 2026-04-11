declare const google: any;
const SCOPES = 'https://www.googleapis.com/auth/calendar.events';

export const initGoogleAuth = (): Promise<string> => {
  return new Promise((resolve, reject) => {
    const client = google.accounts.oauth2.initTokenClient({
      client_id: import.meta.env.VITE_GOOGLE_CLIENT_ID,
      scope: SCOPES,
      callback: (response) => {
        if (response.error) reject(response.error);
        else resolve(response.access_token);
      },
    });
    client.requestAccessToken();
  });
};

export const addShiftToCalendar = async (shift: {
  department: string;
  start_time: string;
  end_time: string;
}, accessToken: string) => {
  const event = {
    summary: `Volunteer Shift – ${shift.department}`,
    start: { dateTime: shift.start_time },
    end: { dateTime: shift.end_time },
    reminders: {
      useDefault: false,
      overrides: [
        { method: 'email', minutes: 1440 },  // 24hr email
        { method: 'popup', minutes: 60 },     // 1hr popup
      ],
    },
  };

  await fetch('https://www.googleapis.com/calendar/v3/calendars/primary/events', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(event),
  });
};