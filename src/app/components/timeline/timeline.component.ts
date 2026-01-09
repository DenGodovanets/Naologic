import {
  Component,
  ViewChild,
  ElementRef,
  signal,
  effect,
  computed,
  ChangeDetectionStrategy,
  afterNextRender,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { Subject } from 'rxjs';
import { combineLatestWith, takeUntil } from 'rxjs/operators';

import { TimelineZoom, WorkCenterDocument, WorkOrderDocument, TimelineColumn } from '../../models';
import { WorkOrderDataService } from '../../services/work-order-data.service';
import { TimelineService } from '../../services/timeline.service';
import { WorkOrderBarComponent } from '../work-order-bar/work-order-bar.component';
import { WorkOrderPanelComponent } from '../work-order-panel/work-order-panel.component';
import { ModeEnum } from '../../enums';
import { TIMELINE_LABELS } from '../../labels/app.labels';

@Component({
  selector: 'app-timeline',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    WorkOrderBarComponent,
    WorkOrderPanelComponent,
  ],
  templateUrl: './timeline.component.html',
  styleUrl: './timeline.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TimelineComponent {
  @ViewChild('timelineGrid') timelineGrid?: ElementRef<HTMLDivElement>;

  zoomLevel = signal<TimelineZoom>('day');
  workCenters = signal<WorkCenterDocument[]>([]);
  workOrders = signal<WorkOrderDocument[]>([]);

  // Computed mapping of work orders by center ID for efficient rendering
  workOrdersByCenter = computed(() => {
    const orders = this.workOrders();
    const map = new Map<string, WorkOrderDocument[]>();

    orders.forEach((order) => {
      const centerId = order.data.workCenterId;
      if (!map.has(centerId)) {
        map.set(centerId, []);
      }
      map.get(centerId)!.push(order);
    });

    return map;
  });

  // Precomputed centers with their work orders - avoids change detection overhead
  centersWithWorkOrders = computed(() => {
    const centers = this.workCenters();
    const ordersByCenter = this.workOrdersByCenter();

    return centers.map((center) => ({
      center,
      workOrders: ordersByCenter.get(center.docId) || [],
    }));
  });

  // Get selected work order for editing
  selectedWorkOrder = computed(() => {
    const id = this.selectedWorkOrderId();
    if (!id) return null;
    return this.workOrders().find((wo) => wo.docId === id) || null;
  });

  timelineColumns = signal<TimelineColumn[]>([]);

  columnWidth = 100; // pixels per column
  rowHeight = 60; // pixels per row

  showPanel = signal(false);
  panelMode = signal<ModeEnum>(ModeEnum.CREATE);
  selectedWorkCenterId = signal<string | null>(null);
  selectedWorkOrderId = signal<string | null>(null);
  prefilledStartDate = signal<string>('');

  hoveredRowIndex = signal<number | null>(null);
  hoveredWorkCenterId = signal<string | null>(null);
  tooltipX = signal(0);
  tooltipY = signal(0);
  todayIndicatorPosition = signal<number>(0);

  // Labels
  labels = TIMELINE_LABELS;

  private destroy$ = new Subject<void>();

  constructor(
    private dataService: WorkOrderDataService,
    private timelineService: TimelineService,
  ) {
    // Load data on initialization
    effect(() => {
      this.loadData();
    });

    // Update timeline when zoom level changes
    effect(() => {
      this.zoomLevel();
      this.updateTimeline();
    });

    // Center scroll after next render when DOM is ready
    afterNextRender(() => {
      const columns = this.timelineColumns();
      if (columns.length > 0) {
        this.centerScrollOnToday(columns);
      }
    });
  }

  /**
   * Load work centers and work orders
   */
  private loadData(): void {
    this.dataService.workCenters$
      .pipe(combineLatestWith(this.dataService.workOrders$), takeUntil(this.destroy$))
      .subscribe(([centers, orders]) => {
        this.workCenters.set(centers);
        this.workOrders.set(orders);
      });
  }

  /**
   * Update timeline columns based on zoom level
   */
  updateTimeline(): void {
    const columns = this.timelineService.getTimelineColumns(this.zoomLevel());
    this.timelineColumns.set(columns);
    
    // Update today indicator position
    const todayPos = this.timelineService.getTodayPosition(columns, this.columnWidth);
    this.todayIndicatorPosition.set(todayPos);
  }

  /**
   * Center the timeline scroll on today's date
   */
  private centerScrollOnToday(columns: TimelineColumn[]): void {
    if (!this.timelineGrid) return;

    const scrollContainer = this.timelineGrid.nativeElement.parentElement;
    if (!scrollContainer) return;

    const scrollOffset = this.timelineService.calculateInitialScrollOffset(
      columns,
      this.columnWidth,
      scrollContainer.clientWidth,
    );

    scrollContainer.scrollLeft = scrollOffset;
  }

  /**
   * Change zoom level
   */
  changeZoom(newZoom: TimelineZoom): void {
    this.zoomLevel.set(newZoom);
  }

  /**
   * Handle click on empty timeline area
   */
  onTimelineClick(event: MouseEvent, workCenterId: string): void {
    // Only create if clicking on empty area (not on a work order bar)
    const target = event.target as HTMLElement;
    if (target.closest('.work-order-bar')) {
      return;
    }

    if (!this.timelineGrid) return;

    const scrollContainer = this.timelineGrid.nativeElement.parentElement;
    if (!scrollContainer) return;

    // Get click position relative to the scroll container
    const scrollContainerRect = scrollContainer.getBoundingClientRect();
    const clickXInViewport = event.clientX - scrollContainerRect.left;
    const scrollLeft = scrollContainer.scrollLeft;

    // Calculate absolute position in the timeline (considering scroll)
    const absoluteX = clickXInViewport + scrollLeft;

    // Calculate which column was clicked
    const columnIndex = Math.floor(absoluteX / this.columnWidth);
    const columns = this.timelineColumns();

    if (columnIndex >= 0 && columnIndex < columns.length) {
      // Get the exact date from the columns array
      const clickedDate = columns[columnIndex].date;
      this.prefilledStartDate.set(this.timelineService.toISODateString(clickedDate));

      this.selectedWorkCenterId.set(workCenterId);
      this.panelMode.set(ModeEnum.CREATE);
      this.showPanel.set(true);
    }
  }

  /**
   * Open edit panel for work order
   */
  openEditPanel(workOrder: WorkOrderDocument): void {
    this.selectedWorkOrderId.set(workOrder.docId);
    this.selectedWorkCenterId.set(workOrder.data.workCenterId);
    this.panelMode.set(ModeEnum.EDIT);
    this.showPanel.set(true);
  }

  /**
   * Close the panel
   */
  closePanel(): void {
    this.showPanel.set(false);
    this.selectedWorkOrderId.set(null);
    this.selectedWorkCenterId.set(null);
    this.prefilledStartDate.set('');
  }

  /**
   * Handle work order deletion
   */
  onWorkOrderDeleted(workOrderId: string): void {
    this.dataService.deleteWorkOrder(workOrderId);
  }

  /**
   * Get position of a work order bar
   */
  getBarPosition(startDate: string): number {
    const date = this.timelineService.parseISODateString(startDate);
    const position = this.timelineService.getDatePosition(
      date,
      this.timelineColumns(),
      this.columnWidth,
    );
    return position;
  }

  /**
   * Get width of a work order bar
   */
  getBarWidth(startDate: string, endDate: string): number {
    return this.timelineService.calculateBarWidth(
      startDate,
      endDate,
      this.timelineColumns(),
      this.columnWidth,
      this.zoomLevel(),
    );
  }

  /**
   * Handle row hover state
   */
  onRowHover(element: HTMLElement, isEnter: boolean, workCenterId?: string): void {
    if (isEnter) {
      element.classList.add('hover');
      if (workCenterId) {
        this.hoveredWorkCenterId.set(workCenterId);
      }
    } else {
      element.classList.remove('hover');
      this.hoveredWorkCenterId.set(null);
      this.hoveredRowIndex.set(null);
    }
  }

  /**
   * Handle row mouse movement for tooltip
   */
  onRowMouseMove(event: MouseEvent, rowIndex: number): void {
    // Don't show tooltip if hovering over work-order-bar
    const target = event.target as HTMLElement;
    if (target.closest('app-work-order-bar') || target.closest('.work-order-bar')) {
      this.hoveredRowIndex.set(null);
      return;
    }

    this.hoveredRowIndex.set(rowIndex);

    // Position relative to viewport (for fixed positioning)
    const mouseX = event.clientX;
    const mouseY = event.clientY;

    this.tooltipX.set(mouseX); // exact mouse position
    this.tooltipY.set(mouseY); // exact mouse position
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
