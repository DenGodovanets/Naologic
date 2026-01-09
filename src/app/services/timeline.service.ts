/**
 * Timeline Service
 * Handles date calculations and timeline rendering logic
 */

import { Injectable } from '@angular/core';
import { TimelineColumn, TimelineZoom } from '../models';

@Injectable({
  providedIn: 'root',
})
export class TimelineService {
  /**
   * Get the list of columns (dates) to display in the timeline
   * Render range (DOM): today ± buffer days/weeks/months
   * Visible range (viewport): much smaller, shows on screen based on columnWidth and screen size
   * Centered on today with reasonable buffer based on zoom level
   */
  getTimelineColumns(zoomLevel: TimelineZoom, viewDate: Date = new Date()): TimelineColumn[] {
    const columns: TimelineColumn[] = [];
    let startDate: Date;
    let endDate: Date;
    let increment: number;

    switch (zoomLevel) {
      case 'day':
        // Render range: today ± 30 days (~61 days total)
        // Visible range on screen: ~14-21 days (depends on width)
        startDate = new Date(viewDate);
        startDate.setDate(startDate.getDate() - 30);
        endDate = new Date(viewDate);
        endDate.setDate(endDate.getDate() + 30);
        increment = 1;
        break;

      case 'week':
        // Render range: today ± 12 weeks (~26 weeks total = ~6 months)
        // Visible range on screen: ~6-10 weeks
        startDate = new Date(viewDate);
        // Move to start of week (Monday)
        const dayOfWeek = startDate.getDay();
        const diff = startDate.getDate() - dayOfWeek + (dayOfWeek === 0 ? -6 : 1);
        startDate.setDate(diff);
        startDate.setDate(startDate.getDate() - 12 * 7); // Go back 12 weeks

        endDate = new Date(viewDate);
        const endDayOfWeek = endDate.getDay();
        const endDiff = endDate.getDate() - endDayOfWeek + (endDayOfWeek === 0 ? -6 : 1);
        endDate.setDate(endDiff);
        endDate.setDate(endDate.getDate() + 12 * 7); // Go forward 12 weeks
        increment = 7;
        break;

      case 'month':
        // Render range: today ± 12 months (2 years total)
        // Or ± 6 months (1 year) if you want more compact
        // Visible range on screen: ~6-12 months
        startDate = new Date(viewDate.getFullYear(), viewDate.getMonth() - 12, 1);
        endDate = new Date(viewDate.getFullYear(), viewDate.getMonth() + 13, 0);
        increment = 1;
        break;

      default:
        startDate = new Date(viewDate);
        startDate.setDate(startDate.getDate() - 30);
        endDate = new Date(viewDate);
        endDate.setDate(endDate.getDate() + 30);
        increment = 1;
    }

    // Generate columns from startDate to endDate
    let currentDate = new Date(startDate);

    if (zoomLevel === 'month') {
      // For month view, generate one column per month
      while (currentDate <= endDate) {
        const column: TimelineColumn = {
          date: new Date(currentDate),
          label: this.formatDateLabel(currentDate, zoomLevel),
          dayOfWeek: undefined,
        };
        columns.push(column);
        currentDate.setMonth(currentDate.getMonth() + 1);
      }
    } else {
      // For day and week view, increment by the specified days
      while (currentDate <= endDate) {
        const column: TimelineColumn = {
          date: new Date(currentDate),
          label: this.formatDateLabel(currentDate, zoomLevel),
          dayOfWeek: this.getDayOfWeekShort(currentDate),
        };
        columns.push(column);
        currentDate.setDate(currentDate.getDate() + increment);
      }
    }

    return columns;
  }

  /**
   * Format date label based on zoom level
   */
  private formatDateLabel(date: Date, zoomLevel: TimelineZoom): string {
    switch (zoomLevel) {
      case 'day':
        return `${date.getDate()}`;

      case 'week':
        const weekStart = new Date(date);
        const weekEnd = new Date(date);
        weekEnd.setDate(weekEnd.getDate() + 6);
        const monthStart = weekStart.toLocaleDateString('en-US', { month: 'short' });
        const dayStart = weekStart.getDate();
        const dayEnd = weekEnd.getDate();
        return `${monthStart} ${dayStart}-${dayEnd}`;

      case 'month':
        return date.toLocaleDateString('en-US', { month: 'short', year: '2-digit' });

      default:
        return date.toDateString();
    }
  }

  /**
   * Get short day of week (Mon, Tue, etc.)
   */
  private getDayOfWeekShort(date: Date): string {
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    return days[date.getDay()];
  }

  /**
   * Calculate the position (left offset) of a date within the visible range
   * @param date - The date to position
   * @param columns - The timeline columns
   * @param columnWidth - Width of each column in pixels
   */
  getDatePosition(date: Date, columns: TimelineColumn[], columnWidth: number): number {
    if (columns.length === 0) return 0;

    // Use local date for comparison, not UTC
    const dateStr = this.toISODateString(date);
    const dateTime = date.getTime();
    const firstColTime = columns[0].date.getTime();
    const lastColTime = columns[columns.length - 1].date.getTime();

    // Detect zoom level by column interval
    let columnIntervalDays = 1;
    if (columns.length > 1) {
      const diff = columns[1].date.getTime() - columns[0].date.getTime();
      columnIntervalDays = diff / (1000 * 60 * 60 * 24);
    }

    // For day view (interval ≈ 1 day), use exact date matching
    if (columnIntervalDays === 1) {
      for (let i = 0; i < columns.length; i++) {
        const col = columns[i];
        const colDateStr = this.toISODateString(col.date);

        if (dateStr === colDateStr) {
          return i * columnWidth;
        }
      }
    }

    // For week/month view, use interpolation
    // If date is before first column
    if (dateTime < firstColTime) {
      return 0;
    }

    // If date is after last column
    if (dateTime > lastColTime) {
      return columns.length * columnWidth;
    }

    // Find the position by interpolation
    for (let i = 0; i < columns.length - 1; i++) {
      const col1Time = columns[i].date.getTime();
      const col2Time = columns[i + 1].date.getTime();

      if (dateTime >= col1Time && dateTime < col2Time) {
        // Interpolate position within the column
        const ratio = (dateTime - col1Time) / (col2Time - col1Time);
        return (i + ratio) * columnWidth;
      }
    }

    // Default to last column position
    return columns.length * columnWidth;
  }

  /**
   * Calculate the width of a work order bar
   * @param startDate - ISO date string
   * @param endDate - ISO date string
   * @param columns - Timeline columns
   * @param columnWidth - Width of each column in pixels
   * @param zoomLevel - Current zoom level
   */
  calculateBarWidth(
    startDate: string,
    endDate: string,
    columns: TimelineColumn[],
    columnWidth: number,
    zoomLevel: TimelineZoom,
  ): number {
    if (columns.length === 0) return 20;

    // Parse dates from ISO strings as local dates, not UTC
    const start = this.parseISODateString(startDate);
    const end = this.parseISODateString(endDate);

    // Detect zoom level by column interval
    let columnIntervalDays = 1;
    if (columns.length > 1) {
      const diff = columns[1].date.getTime() - columns[0].date.getTime();
      columnIntervalDays = diff / (1000 * 60 * 60 * 24);
    }

    // For day view, calculate based on days
    if (columnIntervalDays === 1) {
      const diffTime = end.getTime() - start.getTime();
      const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24)) + 1;
      const minWidth = Math.max(20, diffDays * columnWidth);
      return minWidth;
    }

    // For week/month view, calculate using interpolation
    const startPosition = this.getDatePosition(start, columns, columnWidth);
    const endPosition = this.getDatePosition(end, columns, columnWidth);

    // Add one column width to include the end date
    const width = Math.max(20, endPosition - startPosition + columnWidth);
    return width;
  }

  /**
   * Get current date position for today indicator
   */
  getTodayPosition(columns: TimelineColumn[], columnWidth: number): number {
    const today = new Date();
    return this.getDatePosition(today, columns, columnWidth);
  }

  /**
   * Calculate the scroll offset to center today in the viewport
   * This helps with initial positioning
   * @param columns - Timeline columns
   * @param columnWidth - Width of each column in pixels
   * @param containerWidth - Width of the visible container in pixels
   */
  calculateInitialScrollOffset(
    columns: TimelineColumn[],
    columnWidth: number,
    containerWidth: number,
  ): number {
    const todayPosition = this.getTodayPosition(columns, columnWidth);
    // Center the view on today: scroll so that today is in the middle of the container
    const scrollOffset = Math.max(0, todayPosition - containerWidth / 2);
    return scrollOffset;
  }

  /**
   * Convert Date to ISO date string
   */
  toISODateString(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  /**
   * Parse ISO date string to local Date object (not UTC)
   * This is important to avoid timezone issues
   */
  parseISODateString(dateStr: string): Date {
    const [year, month, day] = dateStr.split('-').map(Number);
    return new Date(year, month - 1, day);
  }
}
