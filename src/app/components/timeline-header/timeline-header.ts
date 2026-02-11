import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TimelineColumn } from '../../models/interfaces';

@Component({
  selector: 'timeline-header',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="header-container" [style.width.px]="totalWidth">
      <div 
        *ngFor="let col of columns" 
        class="header-cell"
        [class.is-weekend]="col.isWeekend">
        <span class="date-label">{{ col.label }}</span>
      </div>
    </div>
  `,
  styles: [`
    @import '../../../styles/variables';
    
    .header-container {
      display: flex;
      height: 100%;
    }

    .header-cell {
      min-width: $column-width-day; // 60px per day
      width: $column-width-day;
      display: flex;
      align-items: center;
      justify-content: center;
      border-right: 1px solid $color-grid-border;
      font-size: 12px;
      font-weight: $font-weight-medium;
      color: $color-text-secondary;
      
      &.is-weekend {
        background-color: rgba(0,0,0,0.02);
      }
    }
  `]
})
export class TimelineHeaderComponent {
  @Input() columns: TimelineColumn[] = [];
  
  // Total width needed to force scrolling
  get totalWidth() {
    return this.columns.length * 60; // 60px per column
  }
}