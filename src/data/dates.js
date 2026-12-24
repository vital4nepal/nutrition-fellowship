/** "2025-01-17" becomes "17 January 2025". */
export const longDate = (iso) =>
    new Date(iso).toLocaleDateString('en-GB', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
        timeZone: 'UTC',
    });

/** "2025-01-17" becomes "01/17/2025". */
export const slashDate = (iso) => {
    const [year, month, day] = iso.slice(0, 10).split('-');
    return `${month}/${day}/${year}`;
};
