/**
 * Data Models and Interfaces for Work Order Schedule Timeline
 * Follows ERP document pattern
 */

import { WorkOrderStatusEnum } from '../enums';

/**
 * Work Order Status Types
 */

/**
 * Work Center Document
 * Represents a production line, machine, or work area
 */
export interface WorkCenterDocument {
  docId: string;
  docType: 'workCenter';
  data: {
    name: string;
  };
}

/**
 * Work Order Document
 * Represents a scheduled work order on a work center
 */
export interface WorkOrderDocument {
  docId: string;
  docType: 'workOrder';
  data: {
    name: string;
    workCenterId: string; // References WorkCenterDocument.docId
    status: WorkOrderStatusEnum;
    startDate: string; // ISO format (e.g., "2025-01-15")
    endDate: string; // ISO format
  };
}

/**
 * Zoom level for timeline
 */
export type TimelineZoom = 'day' | 'week' | 'month';

/**
 * Represents a single date column in the timeline
 */
export interface TimelineColumn {
  date: Date;
  label: string;
  dayOfWeek?: string; // For day/week view
}

/**
 * Status badge configuration
 */
export interface StatusConfig {
  color: string;
  backgroundColor: string;
  label: string;
}
