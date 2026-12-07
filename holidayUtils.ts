import { formatDate, parseDate } from './dateUtils';

const HOLIDAY_CACHE = new Map<number, Set<string>>();

const getVernalEquinoxDay = (year: number): number => {
    return Math.floor(20.8431 + 0.242194 * (year - 1980) - Math.floor((year - 1980) / 4));
};

const getAutumnalEquinoxDay = (year: number): number => {
    return Math.floor(23.2488 + 0.242194 * (year - 1980) - Math.floor((year - 1980) / 4));
};

export const getHolidaysForYear = (year: number): Set<string> => {
    if (HOLIDAY_CACHE.has(year)) {
        return HOLIDAY_CACHE.get(year)!;
    }

    const holidays = new Set<string>();
    const addDate = (m: number, d: number) => {
        holidays.add(`${year}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`);
    };

    addDate(1, 1);   // 元日
    addDate(2, 11);  // 建国記念の日
    addDate(2, 23);  // 天皇誕生日
    addDate(4, 29);  // 昭和の日
    addDate(5, 3);   // 憲法記念日
    addDate(5, 4);   // みどりの日
    addDate(5, 5);   // こどもの日
    addDate(8, 11);  // 山の日
    addDate(11, 3);  // 文化の日
    addDate(11, 23); // 勤労感謝の日

    addDate(3, getVernalEquinoxDay(year));
    addDate(9, getAutumnalEquinoxDay(year));

    const addHappyMonday = (month: number, weekNum: number) => {
        const firstDay = new Date(year, month - 1, 1).getDay();
        let firstMondayDate = 1 + (1 - firstDay + 7) % 7;
        const targetDate = firstMondayDate + (weekNum - 1) * 7;
        addDate(month, targetDate);
    };

    addHappyMonday(1, 2);  // 成人の日
    addHappyMonday(7, 3);  // 海の日
    addHappyMonday(9, 3);  // 敬老の日
    addHappyMonday(10, 2); // スポーツの日

    const sortedBaseHolidays = Array.from(holidays).sort();
    const substituteHolidays = new Set<string>();

    sortedBaseHolidays.forEach(dateStr => {
        const d = parseDate(dateStr);
        if (d.getDay() === 0) { // 日曜日が祝日の場合、振替休日を適用
            let nextDay = new Date(d);
            nextDay.setDate(nextDay.getDate() + 1);
            while (holidays.has(formatDate(nextDay))) {
                nextDay.setDate(nextDay.getDate() + 1);
            }
            substituteHolidays.add(formatDate(nextDay));
        }
    });

    const citizensHolidays = new Set<string>();
    const combinedHolidays = new Set([...holidays, ...substituteHolidays]);

    // 国民の休日 (例：シルバーウィーク)
    const respectAgedDay = (function () {
        const firstDaySep = new Date(year, 8, 1).getDay();
        const firstMondaySep = 1 + (1 - firstDaySep + 7) % 7;
        return firstMondaySep + 14;
    })();

    const autumnDay = getAutumnalEquinoxDay(year);

    if (autumnDay - respectAgedDay === 2) {
        const sandwichDay = respectAgedDay + 1;
        const sandwichStr = `${year}-09-${String(sandwichDay).padStart(2, '0')}`;
        if (!combinedHolidays.has(sandwichStr)) {
            citizensHolidays.add(sandwichStr);
        }
    }

    const finalSet = new Set([...combinedHolidays, ...citizensHolidays]);
    HOLIDAY_CACHE.set(year, finalSet);
    return finalSet;
};

// Helper to check if a date is a holiday based on settings
export const isHoliday = (date: Date, settings: { customHolidays: string[] }): boolean => {
    const dateStr = formatDate(date);
    if (settings.customHolidays.includes(dateStr)) return true;

    const year = date.getFullYear();
    const holidays = getHolidaysForYear(year);
    return holidays.has(dateStr);
};

// Helper to check if a date is a custom event
export const isEvent = (date: Date, customEvents: string[] = []): boolean => {
    const dateStr = formatDate(date);
    return customEvents.includes(dateStr);
};

// Helper to check if a date is weekend
export const isWeekend = (date: Date): boolean => {
    const day = date.getDay();
    return day === 0 || day === 6;
};

