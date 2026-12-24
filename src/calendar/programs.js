// A window longer than a week would fill the month grid, so only the summary and the undated list show it.
export const wide = (e) => !!e.tentative && Date.parse(e.end) - Date.parse(e.start) > 7 * 86400000;

/** The CMS entries and the /api/calendar items by date. An item replaces an entry with the same id. */
export function mergePrograms(programs, items) {
    const byId = new Map(programs.map((e) => [e.id, e]));
    for (const e of items || []) byId.set(e.id, e);
    return [...byId.values()].sort((a, b) => a.start.localeCompare(b.start));
}
