/**
 * Format date to human readable string
 * @param {Date|string} date Date input
 * @returns {string} e.g. "Monday, Oct 12, 2026"
 */
export const formatDate = (date) => {
  if (!date) return '';
  const d = new Date(date);
  return d.toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  });
};

/**
 * Returns the next 7 calendar dates starting from today
 * @returns {Array<{dateStr: string, dayOfWeek: string, displayDate: string}>}
 */
export const getNext7Days = () => {
  const dates = [];
  const daysOfWeek = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  for (let i = 0; i < 7; i++) {
    const d = new Date();
    d.setDate(d.getDate() + i);

    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');

    dates.push({
      dateStr: `${year}-${month}-${day}`, // YYYY-MM-DD
      dayOfWeek: daysOfWeek[d.getDay()], // "Monday", etc
      displayDate: `${d.getDate()} ${months[d.getMonth()]}` // "18 Jun"
    });
  }

  return dates;
};
