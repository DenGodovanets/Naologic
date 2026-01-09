import {
  Component,
  input,
  output,
  ChangeDetectionStrategy,
  HostListener,
  ElementRef,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { WorkOrderDocument } from '../../models';
import { StatusBadgeComponent } from '../status-badge/status-badge.component';

@Component({
  selector: 'app-work-order-bar',
  standalone: true,
  imports: [CommonModule, StatusBadgeComponent],
  templateUrl: './work-order-bar.component.html',
  styleUrl: './work-order-bar.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class WorkOrderBarComponent {
  workOrder = input<WorkOrderDocument>();
  barPosition = input<number>();
  barWidth = input<number>();
  editClick = output<void>();
  deleteClick = output<void>();

  showMenu = false;

  constructor(private elementRef: ElementRef) {}

  /**
   * Listen for clicks outside the component
   */
  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    if (!this.elementRef.nativeElement.contains(event.target)) {
      this.closeMenu();
    }
  }

  /**
   * Toggle actions menu
   */
  toggleMenu(event: MouseEvent): void {
    event.stopPropagation();
    this.showMenu = !this.showMenu;
  }

  /**
   * Close menu
   */
  closeMenu(): void {
    this.showMenu = false;
  }

  /**
   * Handle edit click
   */
  onEdit(event: MouseEvent): void {
    event.stopPropagation();
    this.editClick.emit();
    this.closeMenu();
  }

  /**
   * Handle delete click
   */
  onDelete(event: MouseEvent): void {
    event.stopPropagation();
    if (confirm('Are you sure you want to delete this work order?')) {
      this.deleteClick.emit();
    }
    this.closeMenu();
  }
}
