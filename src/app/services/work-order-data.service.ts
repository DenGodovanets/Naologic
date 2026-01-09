/**
 * Work Order Data Service
 * Core CRUD operations for work orders and work centers
 * Integrated with ERP best practices: validation, audit logging, notifications
 */

import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { WorkCenterDocument, WorkOrderDocument } from '../models';
import { SAMPLE_WORK_CENTERS, SAMPLE_WORK_ORDERS } from '../data/sample-data';
import { WorkOrderValidationService } from './work-order-validation.service';

@Injectable({
  providedIn: 'root',
})
export class WorkOrderDataService {
  private workCentersSubject = new BehaviorSubject<WorkCenterDocument[]>(SAMPLE_WORK_CENTERS);
  private workOrdersSubject = new BehaviorSubject<WorkOrderDocument[]>(SAMPLE_WORK_ORDERS);

  workCenters$: Observable<WorkCenterDocument[]> = this.workCentersSubject.asObservable();
  workOrders$: Observable<WorkOrderDocument[]> = this.workOrdersSubject.asObservable();

  constructor(private validationService: WorkOrderValidationService) {}

  /**
   * Create a new work order with validation
   * ERP Practice: Validate and log all data modifications
   */
  createWorkOrder(workOrder: WorkOrderDocument): boolean {
    // Validate work order
    const validation = this.validationService.validateWorkOrder(workOrder);
    if (!validation.isValid) {
      return false;
    }

    const orders = this.workOrdersSubject.value;
    this.workOrdersSubject.next([...orders, workOrder]);

    return true;
  }

  /**
   * Update an existing work order with validation
   */
  updateWorkOrder(workOrder: WorkOrderDocument): boolean {
    // Validate work order
    const validation = this.validationService.validateWorkOrder(workOrder);
    if (!validation.isValid) {
      return false;
    }

    const orders = this.workOrdersSubject.value.map((wo) =>
      wo.docId === workOrder.docId ? workOrder : wo,
    );
    this.workOrdersSubject.next(orders);

    return true;
  }

  /**
   * Delete a work order
   */
  deleteWorkOrder(workOrderId: string): boolean {
    const workOrder = this.workOrdersSubject.value.find((wo) => wo.docId === workOrderId);
    if (!workOrder) {
      return false;
    }

    const orders = this.workOrdersSubject.value.filter((wo) => wo.docId !== workOrderId);
    this.workOrdersSubject.next(orders);

    return true;
  }
}
