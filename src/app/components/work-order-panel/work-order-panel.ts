import { Component, EventEmitter, Input, Output, OnChanges, SimpleChanges, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { NgSelectModule } from '@ng-select/ng-select';
import { NgbDatepickerModule, NgbDateAdapter, NgbDateNativeAdapter } from '@ng-bootstrap/ng-bootstrap';
import { WorkOrder, WorkCenter, WorkOrderStatus } from '../../models/interfaces';
import { WorkOrderService } from '../../services/work-order';

@Component({
  selector: 'work-order-panel',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, NgSelectModule, NgbDatepickerModule],
  providers: [{ provide: NgbDateAdapter, useClass: NgbDateNativeAdapter }], // Use native Date objects
  templateUrl: './work-order-panel.html',
  styleUrls: ['./work-order-panel.scss']
})
export class WorkOrderPanelComponent implements OnChanges {
  @Input() isOpen = false;
  @Input() mode: 'create' | 'edit' = 'create';
  @Input() activeOrder: WorkOrder | null = null;
  @Input() initialDate: Date | null = null; // Passed when clicking empty grid
  @Input() initialWorkCenterId: string | null = null;
  
  @Output() close = new EventEmitter<void>();
  @Output() save = new EventEmitter<WorkOrder>();

  fb = inject(FormBuilder);

  // Inject Service
  private workOrderService = inject(WorkOrderService); // Needed for overlap check

  form: FormGroup;
  
  statusOptions: WorkOrderStatus[] = ['Open', 'In progress', 'Complete', 'Blocked'];
  centers = this.workOrderService.workCenters; // Signal access

  constructor() {
    this.form = this.fb.group({
      title: ['', Validators.required],
      workCenterId: [null, Validators.required],
      status: ['Open', Validators.required],
      startDate: [null, Validators.required],
      endDate: [null, Validators.required]
    });
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes['isOpen'] && this.isOpen) {
      this.resetForm();
    }
  }

  resetForm() {
    if (this.mode === 'edit' && this.activeOrder) {
      // EDIT MODE: Fill form
      this.form.patchValue({
        title: this.activeOrder.title,
        workCenterId: this.activeOrder.workCenterId,
        status: this.activeOrder.status,
        startDate: new Date(this.activeOrder.startDate),
        endDate: new Date(this.activeOrder.endDate)
      });
    } else {
      // CREATE MODE: Default values
      this.form.reset({
        status: 'Open',
        workCenterId: this.initialWorkCenterId,
        startDate: this.initialDate || new Date(),
        endDate: this.initialDate ? this.addDays(this.initialDate, 7) : new Date()
      });
    }
  }

  onSubmit() {
    if (this.form.invalid) return;

    const val = this.form.value;

    // CONVERSION: NgbDatepicker might return a Date object or {year, month, day} 
    // depending on adapter. Ensure we have valid JS Dates.
    const start = val.startDate;
    const end = val.endDate;

    // 1. Logic Validation: End > Start
    if (end < start) {
      alert('End date must be after start date');
      return;
    }

    // 2. Overlap Validation
    // We construct a temp object to check against existing
    const orderToSave: WorkOrder = {
      id: this.mode === 'edit' ? this.activeOrder!.id : crypto.randomUUID(),
      title: val.title,
      workCenterId: val.workCenterId,
      status: val.status,
      startDate: start.toISOString().split('T')[0],
      endDate: end.toISOString().split('T')[0]
    };
    
    // 3. Call Service & Handle Result
    let success = false;
    
    if (this.mode === 'create') {
      success = this.workOrderService.addOrder(orderToSave);
    } else {
      success = this.workOrderService.updateOrder(orderToSave);
    }

    if (success) {
      this.close.emit(); // Close panel on success
    } else {
      alert('ERROR: This overlaps with an existing order!');
      // We do NOT close the panel so user can fix the date
    }

    const hasOverlap = this.checkOverlap(orderToSave);

    if (hasOverlap) {
      alert('Error: This work order overlaps with an existing order on the same work center.');
      return;
    }

    this.save.emit(orderToSave);
    this.close.emit();
  }

  // --- Helpers ---

  addDays(date: Date, days: number): Date {
    const res = new Date(date);
    res.setDate(res.getDate() + days);
    return res;
  }

  checkOverlap(newOrder: WorkOrder): boolean {
    const existingOrders = this.workOrderService.workOrders();
    
    return existingOrders.some(existing => {
      // Skip self (if editing)
      if (existing.id === newOrder.id) return false;
      // Skip different work centers
      if (existing.workCenterId !== newOrder.workCenterId) return false;

      // Check Date Overlap: (StartA <= EndB) and (EndA >= StartB)
      const startA = new Date(newOrder.startDate).getTime();
      const endA = new Date(newOrder.endDate).getTime();
      const startB = new Date(existing.startDate).getTime();
      const endB = new Date(existing.endDate).getTime();

      return (startA <= endB && endA >= startB);
    });
  }
}