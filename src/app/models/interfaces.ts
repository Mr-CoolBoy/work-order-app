export type ViewMode = 'Day' | 'Week' | 'Month';

export type WorkOrderStatus = 'Open' | 'In progress' | 'Complete' | 'Blocked';

export interface WorkCenter {
  id: string;
  name: string;
}

export interface WorkOrder {
  id: string;
  workCenterId: string;
  title: string;
  status: WorkOrderStatus;
  startDate: string; // ISO Date String '2023-10-25'
  endDate: string;   // ISO Date String '2023-10-28'
}

export interface TimelineColumn {
  date: Date;
  label: string; // 'Mon 25', 'Week 43', 'October'
  isWeekend?: boolean;
}