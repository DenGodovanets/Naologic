import { WorkOrderStatusEnum } from '../enums';
import { STATUS_LABEL } from './status-config';

/**
 * Status Options Configuration
 * Generates dropdown options from status enum and labels
 *
 * This ensures dropdown options are always in sync with:
 * - Available status values (from WorkOrderStatusEnum)
 * - Display labels (from STATUS_LABEL)
 */
export const STATUS_OPTIONS: Array<{ label: string; value: WorkOrderStatusEnum }> = Object.values(
  WorkOrderStatusEnum,
).map((status) => ({
  label: STATUS_LABEL[status],
  value: status,
}));
