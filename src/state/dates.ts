/** For example "Monday 15 February 2027", on this device's own clock. */
export const longDate = (iso: string) =>
  new Date(iso)
    .toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
    .replace(',', '');

/** For example "2027-02-15", for file names. */
export const fileDate = (now: Date) =>
  [now.getFullYear(), now.getMonth() + 1, now.getDate()].map((part) => String(part).padStart(2, '0')).join('-');
