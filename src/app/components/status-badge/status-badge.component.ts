import { Component, input, computed, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { WorkOrderStatusEnum } from '../../enums';
import { STATUS_LABEL } from '../../config/status-config';

@Component({
  selector: 'app-status-badge',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './status-badge.component.html',
  styleUrl: './status-badge.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StatusBadgeComponent {
  status = input<WorkOrderStatusEnum>(WorkOrderStatusEnum.OPEN);
  label = computed(() => STATUS_LABEL[this.status()]);
}
