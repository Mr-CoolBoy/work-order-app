import { Injectable, signal, computed, inject, effect } from '@angular/core';
import { WorkOrder, WorkCenter, ViewMode } from '../models/interfaces';
import { WORK_ORDERS, WORK_CENTERS } from '../data/sample-data';
import { DateCalculationService } from './date-calculation';
import { addDays, addWeeks, addMonths } from 'date-fns';

@Injectable({ providedIn: 'root' })
export class WorkOrderService {
  private dateService = inject(DateCalculationService);

  // --- STATE SIGNALS ---
  readonly workOrders = signal<WorkOrder[]>(WORK_ORDERS);
  readonly workCenters = signal<WorkCenter[]>(WORK_CENTERS);
  readonly viewMode = signal<ViewMode>('Day');
  readonly viewDate = signal<Date>(new Date()); // Center point of view

  // Add a buffer signal for infinite scroll
  readonly scrollBuffer = signal<number>(0);

  // --- COMPUTED SIGNALS ---
  // Automatically updates when viewMode or viewDate changes
  readonly columns = computed(() => 
    this.dateService.generateColumns(this.viewDate(), this.viewMode())
  );
  
// Add this helper for the template
  readonly timelineStart = computed(() => this.columns()[0]?.date || new Date());
 
  constructor() {
  // 1. Load from Storage on Init
  const saved = localStorage.getItem('workOrders');
  if (saved) {
    this.workOrders.set(JSON.parse(saved));
  }

  // 2. Save to Storage whenever Signal changes
  effect(() => {
    localStorage.setItem('workOrders', JSON.stringify(this.workOrders()));
  });
}

  // Action to Load More Data (Infinite Scroll)
  loadMoreFuture() {
    // Add logic here to fetch more data if connected to API
    // For now, we extend the view buffer
    this.scrollBuffer.update(b => b + 10); 
  }

  // --- ACTIONS ---

// 1. The Validator Algorithm
checkOverlap(newOrder: WorkOrder): boolean {
  const existingOrders = this.workOrders(); // Get current signal value
  
  return existingOrders.some(existing => {
    // A. Skip the order itself (if we are editing)
    if (existing.id === newOrder.id) return false;

    // B. Skip orders on different work centers
    if (existing.workCenterId !== newOrder.workCenterId) return false;

    // C. Check Date Overlap
    // Formula: (StartA <= EndB) and (EndA >= StartB)
    const newStart = new Date(newOrder.startDate).getTime();
    const newEnd = new Date(newOrder.endDate).getTime();
    const existStart = new Date(existing.startDate).getTime();
    const existEnd = new Date(existing.endDate).getTime();

    return (newStart <= existEnd && newEnd >= existStart);
  });
}

// 2. Add Order (Create)
addOrder(order: WorkOrder): boolean {
  if (this.checkOverlap(order)) {
    return false; // Failed
  }
  // Update Signal: Create new array with new item
  this.workOrders.update(current => [...current, order]);
  return true; // Success
}

// 3. Update Order (Edit)
updateOrder(updatedOrder: WorkOrder): boolean {
  if (this.checkOverlap(updatedOrder)) {
    return false; // Failed
  }
  // Update Signal: Map through and replace the matching ID
  this.workOrders.update(current => 
    current.map(o => o.id === updatedOrder.id ? updatedOrder : o)
  );
  return true; // Success
}

// 4. Delete Order
deleteOrder(orderId: string) {
  this.workOrders.update(current => 
    current.filter(o => o.id !== orderId)
  );
}

  setMode(mode: ViewMode) {
    this.viewMode.set(mode);
  }
  
}