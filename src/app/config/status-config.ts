import { WorkOrderStatusEnum } from '../enums';

/**
 * Status Labels Configuration
 * Maps work order statuses to their user-friendly display labels
 *
 * This separates business logic (enums) from UI presentation (labels)
 * following ERP best practices
 */
export const STATUS_LABEL: Record<WorkOrderStatusEnum, string> = {
  [WorkOrderStatusEnum.OPEN]: 'Open',
  [WorkOrderStatusEnum.IN_PROGRESS]: 'In Progress',
  [WorkOrderStatusEnum.COMPLETE]: 'Complete',
  [WorkOrderStatusEnum.BLOCKED]: 'Blocked',
};
