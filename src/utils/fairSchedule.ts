import type { FairLocation } from '../config/storeConfig';

export interface NextOccurrenceInfo {
  fair: FairLocation;
  nextDate: Date;
  isHappeningNow: boolean;
  isToday: boolean;
  isTomorrow: boolean;
  relativeBadge: string;
  formattedDate: string;
  msUntilStart: number;
}

const WEEKDAYS_SHORT = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];

export function getNextOccurrence(
  fair: FairLocation,
  referenceDate: Date = new Date()
): NextOccurrenceInfo {
  const now = new Date(referenceDate);
  const currentDay = now.getDay();
  let daysAhead = (fair.weekday - currentDay + 7) % 7;

  const startToday = new Date(now);
  startToday.setHours(fair.startHour, fair.startMinute, 0, 0);

  const endToday = new Date(now);
  endToday.setHours(fair.endHour, fair.endMinute, 0, 0);

  const isHappeningNow =
    daysAhead === 0 && now.getTime() >= startToday.getTime() && now.getTime() <= endToday.getTime();

  // Se é hoje mas já encerrou, avança 7 dias para a próxima semana
  if (daysAhead === 0 && now.getTime() > endToday.getTime()) {
    daysAhead = 7;
  }

  const nextDate = new Date(now);
  nextDate.setDate(now.getDate() + daysAhead);
  nextDate.setHours(fair.startHour, fair.startMinute, 0, 0);

  const isToday = daysAhead === 0;
  const isTomorrow = daysAhead === 1;

  const dayStr = nextDate.getDate().toString().padStart(2, '0');
  const monthStr = (nextDate.getMonth() + 1).toString().padStart(2, '0');
  const formattedDate = `${WEEKDAYS_SHORT[nextDate.getDay()]}, ${dayStr}/${monthStr}`;

  let relativeBadge = `Em ${daysAhead} dias`;
  if (isHappeningNow) {
    relativeBadge = 'Acontecendo agora!';
  } else if (isToday) {
    relativeBadge = 'Hoje!';
  } else if (isTomorrow) {
    relativeBadge = 'Amanhã!';
  }

  return {
    fair,
    nextDate,
    isHappeningNow,
    isToday,
    isTomorrow,
    relativeBadge,
    formattedDate,
    msUntilStart: Math.max(0, nextDate.getTime() - now.getTime()),
  };
}

export function getSortedUpcomingFairs(
  fairs: FairLocation[],
  referenceDate: Date = new Date()
): NextOccurrenceInfo[] {
  return fairs
    .map((fair) => getNextOccurrence(fair, referenceDate))
    .sort((a, b) => {
      if (a.isHappeningNow && !b.isHappeningNow) return -1;
      if (!a.isHappeningNow && b.isHappeningNow) return 1;
      return a.nextDate.getTime() - b.nextDate.getTime();
    });
}

export function formatCountdownParts(ms: number): {
  days: number;
  hours: number;
  minutes: number;
} {
  const totalMinutes = Math.max(0, Math.floor(ms / 60000));
  const days = Math.floor(totalMinutes / (60 * 24));
  const hours = Math.floor((totalMinutes % (60 * 24)) / 60);
  const minutes = totalMinutes % 60;
  return { days, hours, minutes };
}
