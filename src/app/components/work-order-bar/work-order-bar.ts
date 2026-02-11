import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { WorkOrder } from '../../models/interfaces';

@Component({
  selector: 'work-order-bar',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './work-order-bar.html',
  styleUrls: ['./work-order-bar.scss']
})
export class WorkOrderBarComponent {
  @Input({ required: true }) order!: WorkOrder;
  @Output() edit = new EventEmitter<WorkOrder>();
  @Output() delete = new EventEmitter<string>();

  isHovered = false;
  showMenu = false;

  toggleMenu(e: Event) {
    e.stopPropagation();
    this.showMenu = !this.showMenu;
  }

  onEdit(e: Event) {
    e.stopPropagation();
    this.edit.emit(this.order);
    this.showMenu = false;
  }

  onDelete(e: Event) {
    e.stopPropagation();
    this.showMenu = false;
    
    // Native browser confirmation popup
    if (window.confirm(`Are you sure you want to delete ${this.order.title}?`)) {
      this.delete.emit(this.order.id);
    }
  }
}