/**
 * Work Order Status Enumeration
 * Represents all possible states of a work order in the ERP system
 *
 * Used across components, services, and data models
 */
export enum WorkOrderStatusEnum {
  OPEN = 'open',
  IN_PROGRESS = 'in-progress',
  COMPLETE = 'complete',
  BLOCKED = 'blocked',
}
