import { Component, ViewChild, ElementRef, inject, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { WorkOrderService } from '../../services/work-order';
import { DateCalculationService } from '../../services/date-calculation';
import { TimelineHeaderComponent } from '../timeline-header/timeline-header';
import { WorkOrderBarComponent } from '../work-order-bar/work-order-bar'; // We will make this next
import { WorkOrderPanelComponent } from '../work-order-panel/work-order-panel';
import { ViewMode, WorkOrder } from '../../models/interfaces';

@Component({
  selector: 'timeline',
  standalone: true,
  imports: [CommonModule, TimelineHeaderComponent, WorkOrderBarComponent, WorkOrderPanelComponent],
  templateUrl: './timeline.html',
  styleUrls: ['./timeline.scss']
})
export class TimelineComponent {
  workOrderService = inject(WorkOrderService);
  dateService = inject(DateCalculationService);

  @ViewChild('headerTrack') headerTrack!: ElementRef;
  @ViewChild('sidebarTrack') sidebarTrack!: ElementRef;
  @ViewChild('mainScroll') mainScroll!: ElementRef;

// Dynamic Column Width based on View Mode
  get columnWidth() {
    switch (this.workOrderService.viewMode()) {
      case 'Day': return 60;
      case 'Week': return 150;  // Wider for weeks
      case 'Month': return 200; // Wider for months
      default: return 60;
    }
  }

  get totalWidth() {
    return this.workOrderService.columns().length * this.columnWidth;
  }

  // UPDATED: Scroll Logic with "Infinite" Trigger
  onScroll(event: Event) {
    const target = event.target as HTMLElement;
    
    // 1. Sync Tracks
    if (this.headerTrack) this.headerTrack.nativeElement.scrollLeft = target.scrollLeft;
    if (this.sidebarTrack) this.sidebarTrack.nativeElement.scrollTop = target.scrollTop;

    // 2. Infinite Scroll Detection (Right Side)
    const threshold = 100; // px from edge
    if (target.scrollLeft + target.clientWidth >= target.scrollWidth - threshold) {
      console.log('End reached! Loading more time...');
      this.workOrderService.loadMoreFuture();
    }
  }  

  getOrders(centerId: string) {
    return this.workOrderService.workOrders().filter(o => o.workCenterId === centerId);
  }

  // --- Panel State ---
  isPanelOpen = false;
  panelMode: 'create' | 'edit' = 'create';
  selectedOrder: WorkOrder | null = null;
  newOrderDate: Date | null = null;
  newOrderCenterId: string | null = null;

  // 1. Open for Create (Click on Empty Cell)
  onEmptyCellClick(event: MouseEvent, centerId: string) {
    // Don't trigger if we clicked a bar
    if ((event.target as HTMLElement).closest('work-order-bar') || this.isPanelOpen) return;

    // A. Calculate Click Position
  const rect = (event.currentTarget as HTMLElement).getBoundingClientRect();
  const clickX = event.clientX - rect.left;
  const width = rect.width;
  
  // B. Convert Position to Date Index
  // click % * total days = index
  const columns = this.workOrderService.columns();
  const totalDays = columns.length;
  const clickRatio = clickX / width;
  const dayIndex = Math.floor(clickRatio * totalDays);
  
  // C. Get the Date Object
  const clickedDate = columns[dayIndex]?.date || new Date();

    this.panelMode = 'create';
    this.newOrderDate = clickedDate;
    this.newOrderCenterId = centerId;
    this.selectedOrder = null;
    this.isPanelOpen = true;
  }

  // 2. Open for Edit (Emitted from Bar Component)
  onEditOrder(order: WorkOrder) {
    this.panelMode = 'edit';
    this.selectedOrder = order;
    this.isPanelOpen = true;
  }

  // 3. Delete (Emitted from Bar Component)
  onDeleteOrder(orderId: string) {
    if(confirm('Are you sure you want to delete this order?')) {
      this.workOrderService.deleteOrder(orderId);
    }
  }

  // 4. Save (Emitted from Panel)
  onPanelSave(order: WorkOrder) {
    if (this.panelMode === 'create') {
      this.workOrderService.addOrder(order);
    } else {
      this.workOrderService.updateOrder(order);
    }
    this.isPanelOpen = false;
  }

  // In timeline.ts
  getOrderPosition(order: any) {
    // 1. Get the starting line of the grid
    const viewStart = this.workOrderService.timelineStart();
    
    // 2. Get the current zoom level ('Day', 'Week', or 'Month')
    const currentMode = this.workOrderService.viewMode();
    
    // 3. Pass them to the updated math engine
    return this.dateService.getPosition(
      order.startDate, 
      order.endDate, 
      viewStart, 
      currentMode
    );
  }
  
  get todayPosition() {
      // Calculate where "Today" line should be
      // (Similar logic to getOrderPosition but for a single point)
      return '50%'; // Placeholder until we calculate it
  }

  jumpToToday() {
  this.workOrderService.viewDate.set(new Date());
  // Optional: Scroll to center (requires manipulating scrollLeft)
}

isDropdownOpen = false;

toggleDropdown(event: Event) {
  event.stopPropagation();
  this.isDropdownOpen = !this.isDropdownOpen;
}

selectViewMode(mode: ViewMode, event: Event) {
  event.stopPropagation();
  this.workOrderService.setMode(mode);
  this.isDropdownOpen = false;
}

// Optional: Close dropdown when clicking outside
@HostListener('document:click')
closeDropdown() {
  this.isDropdownOpen = false;
}
// Add this to handle wheel scrolling
@HostListener('wheel', ['$event'])
onWheelScroll(event: WheelEvent) {
  // Only intercept if hovering over the grid body
  const target = event.target as HTMLElement;
  const gridBody = this.mainScroll?.nativeElement;
  
  if (gridBody && gridBody.contains(target)) {
    // If scrolling vertically on mouse, translate to horizontal scroll
    if (event.deltaY !== 0) {
      gridBody.scrollLeft += event.deltaY;
      event.preventDefault(); // Prevent vertical page scrolling
    }
  }
}
}