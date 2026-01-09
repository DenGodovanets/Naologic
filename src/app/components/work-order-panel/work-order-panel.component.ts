import { Component, input, output, signal, effect, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormGroup, FormBuilder, Validators } from '@angular/forms';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { NgSelectModule } from '@ng-select/ng-select';

import { WorkOrderDocument } from '../../models';
import { WorkOrderDataService } from '../../services/work-order-data.service';
import { StatusBadgeComponent } from '../status-badge/status-badge.component';
import { ModeEnum, WorkOrderStatusEnum, FormControlNameEnum } from '../../enums';
import { STATUS_OPTIONS } from '../../config/status-options.config';
import { WORK_ORDER_PANEL_LABELS } from '../../labels/app.labels';

@Component({
  selector: 'app-work-order-panel',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, NgbModule, NgSelectModule, StatusBadgeComponent],
  templateUrl: './work-order-panel.component.html',
  styleUrl: './work-order-panel.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class WorkOrderPanelComponent {
  mode = input<ModeEnum>(ModeEnum.CREATE);
  workCenterId = input<string>('');
  workOrderId = input<string>('');
  prefilledStartDate = input<string>('');
  workOrder = input<WorkOrderDocument | null>(null);
  allWorkOrders = input<WorkOrderDocument[]>([]);

  saved = output<WorkOrderDocument>();
  closed = output<void>();

  form = signal<FormGroup | null>(null);
  modeEnum = ModeEnum;
  formControlName = FormControlNameEnum;
  statusOptions = STATUS_OPTIONS;
  labels = WORK_ORDER_PANEL_LABELS;

  overlapError = signal(false);
  errorMessage = signal('');
  isSubmitting = signal(false);

  constructor(
    private fb: FormBuilder,
    private dataService: WorkOrderDataService,
  ) {
    effect(() => {
      this.initializeForm();
      this.loadWorkOrder();
    });
  }

  /**
   * Initialize reactive form with validation
   */
  private initializeForm(): void {
    const form = this.fb.group(
      {
        [FormControlNameEnum.NAME]: ['', [Validators.required, Validators.minLength(2)]],
        [FormControlNameEnum.STATUS]: [WorkOrderStatusEnum.OPEN, Validators.required],
        [FormControlNameEnum.START_DATE]: ['', Validators.required],
        [FormControlNameEnum.END_DATE]: ['', Validators.required],
      },
      { validators: this.endDateAfterStartDateValidator.bind(this) },
    );
    this.form.set(form);
  }

  /**
   * Load work order data for edit mode or pre-fill dates for create mode
   */
  private loadWorkOrder(): void {
    const currentForm = this.form();
    if (!currentForm) return;

    if (this.mode() === ModeEnum.EDIT && this.workOrder()) {
      // Load existing work order for editing
      const wo = this.workOrder();
      if (wo) {
        currentForm.patchValue({
          [FormControlNameEnum.NAME]: wo.data.name,
          [FormControlNameEnum.STATUS]: wo.data.status,
          [FormControlNameEnum.START_DATE]: wo.data.startDate,
          [FormControlNameEnum.END_DATE]: wo.data.endDate,
        });
      }
    } else if (this.mode() === ModeEnum.CREATE && this.prefilledStartDate()) {
      // Pre-fill start date from click position
      const startDate = new Date(this.prefilledStartDate());
      const endDate = new Date(startDate);
      endDate.setDate(endDate.getDate() + 7);

      currentForm.patchValue({
        [FormControlNameEnum.START_DATE]: this.dateToISOString(startDate),
        [FormControlNameEnum.END_DATE]: this.dateToISOString(endDate),
      });
    }
  }

  /**
   * Convert Date to ISO string (YYYY-MM-DD)
   */
  private dateToISOString(date: Date): string {
    return date.toISOString().split('T')[0];
  }

  /**
   * Validator: end date must be after start date
   */
  private endDateAfterStartDateValidator(control: any): { [key: string]: boolean } | null {
    const group = control as FormGroup;
    const startDate = group.get(FormControlNameEnum.START_DATE)?.value;
    const endDate = group.get(FormControlNameEnum.END_DATE)?.value;

    if (startDate && endDate) {
      if (new Date(endDate) <= new Date(startDate)) {
        return { endDateBeforeStart: true };
      }
    }

    return null;
  }

  /**
   * Check if a work order overlaps with existing orders on the same work center
   */
  private checkOverlap(startDate: string, endDate: string, excludeOrderId?: string): boolean {
    const orders = this.allWorkOrders().filter(
      (wo) => wo.data.workCenterId === this.workCenterId(),
    );
    const start = new Date(startDate);
    const end = new Date(endDate);

    return orders.some((order) => {
      if (excludeOrderId && order.docId === excludeOrderId) {
        return false;
      }

      const orderStart = new Date(order.data.startDate);
      const orderEnd = new Date(order.data.endDate);

      return start <= orderEnd && end >= orderStart;
    });
  }

  /**
   * Generate unique ID for new work order
   */
  private generateWorkOrderId(): string {
    const orders = this.allWorkOrders();
    const maxId = Math.max(
      0,
      ...orders.map((wo) => {
        const match = wo.docId.match(/\d+/);
        return match ? parseInt(match[0], 10) : 0;
      }),
    );
    return `wo-${String(maxId + 1).padStart(3, '0')}`;
  }

  /**
   * Handle form submission
   */
  onSubmit(): void {
    const currentForm = this.form();
    if (!currentForm || !currentForm.valid) {
      this.errorMessage.set(this.labels.errors.fixErrors);
      return;
    }

    this.isSubmitting.set(true);
    this.overlapError.set(false);
    this.errorMessage.set('');

    const startDate = currentForm.get(FormControlNameEnum.START_DATE)?.value;
    const endDate = currentForm.get(FormControlNameEnum.END_DATE)?.value;

    // Check for overlap with existing work orders
    const hasOverlap = this.checkOverlap(
      startDate,
      endDate,
      this.mode() === ModeEnum.EDIT ? this.workOrderId() : undefined,
    );

    if (hasOverlap) {
      this.overlapError.set(true);
      this.errorMessage.set(this.labels.errors.overlapError);
      this.isSubmitting.set(false);
      return;
    }

    // Create or update work order
    const workOrder: WorkOrderDocument = {
      docId: this.mode() === ModeEnum.CREATE ? this.generateWorkOrderId() : this.workOrderId(),
      docType: 'workOrder',
      data: {
        name: currentForm.get(FormControlNameEnum.NAME)?.value,
        workCenterId: this.workCenterId(),
        status: currentForm.get(FormControlNameEnum.STATUS)?.value,
        startDate,
        endDate,
      },
    };

    // Save via service
    const success =
      this.mode() === ModeEnum.CREATE
        ? this.dataService.createWorkOrder(workOrder)
        : this.dataService.updateWorkOrder(workOrder);

    if (success) {
      this.saved.emit(workOrder);
    }

    this.isSubmitting.set(false);
  }

  /**
   * Close panel without saving
   */
  onCancel(): void {
    this.closed.emit();
  }

  /**
   * Close panel when clicking outside
   */
  onBackdropClick(): void {
    this.closed.emit();
  }
}
