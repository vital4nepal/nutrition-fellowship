import { t } from '../i18n/index.js';
import NepaliDate from 'nepali-date-converter';

export const months = 'वैशाख जेठ असार साउन भदौ असोज कात्तिक मंसिर पुस माघ फागुन चैत'.split(' ');
export const digits = (value) => String(value).replace(/\d/g, (d) => '०१२३४५६७८९'[d]);
export const today = () =>
    new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Kathmandu' }).format(new Date());
export function bs(iso) {
    const [year, month, day] = iso.split('-').map(Number);
    return new NepaliDate(new Date(year, month - 1, day, 12)).getBS();
}
export function ad(year, month, day = 1) {
    const date = new NepaliDate(year, month, day).getAD();
    return new Date(Date.UTC(date.year, date.month, date.date)).toISOString().slice(0, 10);
}
export function length(year, month) {
    const next = month === 11 ? ad(year + 1, 0) : ad(year, month + 1);
    return (Date.parse(next) - Date.parse(ad(year, month))) / 86400000;
}
export function label(iso) {
    const { year, month, date } = bs(iso);
    return digits(date) + ' ' + months[month] + ' ' + digits(year);
}

/** True for a day that exists, such as 2027-01-31. */
export const isDay = (d) =>
    /^\d{4}-\d\d-\d\d$/.test(d) && Number.isFinite(Date.parse(d)) && new Date(d).toISOString().startsWith(d);
const isTime = (time) => /^([01]\d|2[0-3]):[0-5]\d$/.test(time);

/** True for real days in the right order. The Nepali calendar converts the years 2000 to 2089 BS only. */
export const validDays = ({ start, end }) =>
    isDay(start) && isDay(end) && start >= ad(2000, 0) && end >= start && end < ad(2090, 0);
/** True for no times, or for a start time before the end time. */
export const validTimes = ({ start, end, from, to }) =>
    (!from && !to) || (isTime(from) && isTime(to) && start + from < end + to);

export const range = (e) =>
    label(e.start) +
    (e.end !== e.start ? t('dateRangeTo') + label(e.end) : '') +
    (e.from ? ' · ' + e.from + '-' + e.to + ' NPT' : '');
