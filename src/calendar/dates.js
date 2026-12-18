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
export const range = (e) =>
    label(e.start) +
    (e.end !== e.start ? t('dateRangeTo') + label(e.end) : '') +
    (e.from ? ' · ' + e.from + '-' + e.to + ' NPT' : '');
