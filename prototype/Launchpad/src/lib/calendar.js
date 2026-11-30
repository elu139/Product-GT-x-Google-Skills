// Builds a Google Calendar "add event" URL.
//
// The prototype runs in a sandboxed frame where downloads are blocked, so an
// .ics file would silently fail. A calendar template URL opens in a new tab and
// works for real: the user lands on Google Calendar with the event pre-filled
// and clicks Save. That makes "add to calendar" demonstrable live rather than
// something to film.
const TIMES = { '9:00 AM': 9, '10:00 AM': 10, '11:00 AM': 11, '12:00 PM': 12,
  '4:00 PM': 16, '4:30 PM': 16.5, '5:00 PM': 17, '5:30 PM': 17.5, '6:00 PM': 18,
  '6:30 PM': 18.5, '7:00 PM': 19, '7:30 PM': 19.5, '8:00 PM': 20 };

function stamp(isoDate, hourFloat) {
  const h = Math.floor(hourFloat);
  const m = Math.round((hourFloat - h) * 60);
  const d = isoDate.replace(/-/g, '');
  return `${d}T${String(h).padStart(2, '0')}${String(m).padStart(2, '0')}00`;
}

export function calendarUrl({ title, isoDate, time, details, location = 'Google Meet' }) {
  const start = TIMES[time] ?? 18;
  const end = start + 0.5; // every session is 30 minutes
  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: title,
    dates: `${stamp(isoDate, start)}/${stamp(isoDate, end)}`,
    details: details || '',
    location,
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}
