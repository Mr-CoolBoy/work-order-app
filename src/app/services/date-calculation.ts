import { Injectable } from '@angular/core';
import { 
  addDays, addWeeks, addMonths, 
  startOfWeek, startOfMonth, 
  format, eachDayOfInterval, eachWeekOfInterval, eachMonthOfInterval,
  differenceInHours
} from 'date-fns';
import { ViewMode, TimelineColumn } from '../models/interfaces';

@Injectable({ providedIn: 'root' })
export class DateCalculationService {

  // 1. Expanded Range Generation
  generateColumns(viewDate: Date, mode: ViewMode): TimelineColumn[] {
    let start: Date, end: Date;

    switch (mode) {
      case 'Day':
        // Generate 90 days total (45 past, 45 future)
        start = addDays(viewDate, -45); 
        end = addDays(viewDate, 45);
        return eachDayOfInterval({ start, end }).map(d => ({
          date: d,
          label: format(d, 'dd MMM'),
          isWeekend: d.getDay() === 0 || d.getDay() === 6
        }));

      case 'Week':
        // Generate ~1 year of weeks
        start = addWeeks(startOfWeek(viewDate), -26);
        end = addWeeks(startOfWeek(viewDate), 26);
        return eachWeekOfInterval({ start, end }).map(d => ({
          date: d,
          label: `W${format(d, 'wo')} - ${format(d, 'MMM')}`,
          isWeekend: false
        }));

      case 'Month':
        // Generate ~3 years of months
        start = addMonths(startOfMonth(viewDate), -18);
        end = addMonths(startOfMonth(viewDate), 18);
        return eachMonthOfInterval({ start, end }).map(d => ({
          date: d,
          label: format(d, 'MMM yyyy'),
          isWeekend: false
        }));
    }
  }

  // 2. The "Pixel Per Day" Math
  getPosition(startDate: string, endDate: string, timelineStart: Date, mode: ViewMode): { left: string, width: string } {
    const start = new Date(startDate);
    // Add 23 hours and 59 mins to the end date so it spans the full final day
    const end = new Date(endDate);
    end.setHours(23, 59, 59); 

    // Determine how many pixels a single day takes up in the current view
    let pixelsPerDay = 60; // Default Day view
    if (mode === 'Week') pixelsPerDay = 150 / 7;
    if (mode === 'Month') pixelsPerDay = 200 / (365.25 / 12); // Average days in month

    // Calculate exact hours difference to allow for fractions of a day
    const hoursOffset = differenceInHours(start, timelineStart);
    const hoursDuration = differenceInHours(end, start);

    const leftPx = (hoursOffset / 24) * pixelsPerDay;
    const widthPx = (hoursDuration / 24) * pixelsPerDay;

    // Return exact PIXELS, not percentages
    return { 
      left: `${Math.max(0, leftPx)}px`, // Prevent negative left positions
      width: `${Math.max(0, widthPx)}px` 
    };
  }
}