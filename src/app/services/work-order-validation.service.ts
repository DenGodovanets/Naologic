/**
 * Work Order Validation Rule Engine
 * Centralizes business rules for work order management
 * ERP Best Practice: Separate business logic from components
 */

import { Injectable } from '@angular/core';
import { WorkOrderDocument } from '../models';
import { WorkOrderStatusEnum } from '../enums';

export interface ValidationError {
  code: string;
  message: string;
  field?: string;
  severity: 'error' | 'warning';
}

export interface ValidationResult {
  isValid: boolean;
  errors: ValidationError[];
}

@Injectable({
  providedIn: 'root',
})
export class WorkOrderValidationService {
  /**
   * Validate complete work order
   */
  validateWorkOrder(workOrder: WorkOrderDocument): ValidationResult {
    const errors: ValidationError[] = [];

    // Validate name
    errors.push(...this.validateName(workOrder.data.name));

    // Validate dates
    errors.push(...this.validateDates(workOrder.data.startDate, workOrder.data.endDate));

    // Validate status
    errors.push(...this.validateStatus(workOrder.data.status));

    // Validate work center reference
    errors.push(...this.validateWorkCenterId(workOrder.data.workCenterId));

    return {
      isValid: errors.filter((e) => e.severity === 'error').length === 0,
      errors,
    };
  }

  /**
   * Validate work order name
   * ERP Rule: Name must be unique and descriptive
   */
  private validateName(name: string): ValidationError[] {
    const errors: ValidationError[] = [];

    if (!name || name.trim().length === 0) {
      errors.push({
        code: 'WO_NAME_REQUIRED',
        message: 'Work order name is required',
        field: 'name',
        severity: 'error',
      });
    } else if (name.length < 2) {
      errors.push({
        code: 'WO_NAME_TOO_SHORT',
        message: 'Work order name must be at least 2 characters',
        field: 'name',
        severity: 'error',
      });
    } else if (name.length > 100) {
      errors.push({
        code: 'WO_NAME_TOO_LONG',
        message: 'Work order name must be less than 100 characters',
        field: 'name',
        severity: 'error',
      });
    }

    return errors;
  }

  /**
   * Validate work order dates
   * ERP Rule: Dates must be logical (end > start), future dates for planning
   */
  private validateDates(startDate: string, endDate: string): ValidationError[] {
    const errors: ValidationError[] = [];

    if (!startDate) {
      errors.push({
        code: 'WO_START_DATE_REQUIRED',
        message: 'Start date is required',
        field: 'startDate',
        severity: 'error',
      });
    }

    if (!endDate) {
      errors.push({
        code: 'WO_END_DATE_REQUIRED',
        message: 'End date is required',
        field: 'endDate',
        severity: 'error',
      });
    }

    if (startDate && endDate) {
      const start = new Date(startDate);
      const end = new Date(endDate);

      if (end <= start) {
        errors.push({
          code: 'WO_INVALID_DATE_RANGE',
          message: 'End date must be after start date',
          field: 'endDate',
          severity: 'error',
        });
      }

      // Warning: Very long orders (> 90 days)
      const daysSpan = (end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24);
      if (daysSpan > 90) {
        errors.push({
          code: 'WO_LONG_DURATION',
          message: `Work order spans ${Math.ceil(daysSpan)} days - consider breaking into smaller orders`,
          severity: 'warning',
        });
      }
    }

    return errors;
  }

  /**
   * Validate work order status
   * ERP Rule: Status must be one of allowed values
   */
  private validateStatus(status: WorkOrderStatusEnum): ValidationError[] {
    const validStatuses: WorkOrderStatusEnum[] = [
      WorkOrderStatusEnum.OPEN,
      WorkOrderStatusEnum.IN_PROGRESS,
      WorkOrderStatusEnum.COMPLETE,
      WorkOrderStatusEnum.BLOCKED,
    ];

    if (!validStatuses.includes(status)) {
      return [
        {
          code: 'WO_INVALID_STATUS',
          message: `Invalid status. Must be one of: ${validStatuses.join(', ')}`,
          field: 'status',
          severity: 'error',
        },
      ];
    }

    return [];
  }

  /**
   * Validate work center reference
   * ERP Rule: Work order must reference valid work center
   */
  private validateWorkCenterId(workCenterId: string): ValidationError[] {
    if (!workCenterId || workCenterId.trim().length === 0) {
      return [
        {
          code: 'WO_WORK_CENTER_REQUIRED',
          message: 'Work center must be selected',
          field: 'workCenterId',
          severity: 'error',
        },
      ];
    }

    return [];
  }
}
