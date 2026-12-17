// Name: YOUR NAME | Reg No: YOUR-REG-NO
// APP CLOCK. Every time rule in the app must call now() from here,
// never new Date() directly. Admin buttons move the clock forward.
const CLOCK_KEY = 'souq-clock';
export const CLOCK_START = new Date('2026-12-14T09:00:00').getTime(); // fixed start date

function write(clock) {
  try { localStorage.setItem(CLOCK_KEY, JSON.stringify(clock)); } catch { /* storage full or blocked */ }
  window.dispatchEvent(new Event('souq-clock-change')); // tells useNow to refresh
  return clock;
}

function read() {
  try {
    const c = JSON.parse(localStorage.getItem(CLOCK_KEY));
    if (c && typeof c.realStart === 'number' && typeof c.manual === 'number') return c;
  } catch { /* broken save: fall through and start again */ }
  return { realStart: Date.now(), manual: 0 };
}

// Fixed start + real time that passed since reset + minutes the admin added by hand.
export function now() {
  const c = read();
  return CLOCK_START + (Date.now() - c.realStart) + c.manual;
}

export function advanceClock(ms) {
  const c = read();
  write({ realStart: c.realStart, manual: c.manual + ms });
}

export function resetClock() {
  write({ realStart: Date.now(), manual: 0 });
}

export const HOUR = 60 * 60 * 1000;
export const DAY = 24 * HOUR;
