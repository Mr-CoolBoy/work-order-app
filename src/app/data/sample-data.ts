// src/app/data/sample-data.ts
import { WorkCenter, WorkOrder } from '../models/interfaces';

export const WORK_CENTERS: WorkCenter[] = [
  { id: 'wc1', name: 'Extrusion Line A' },
  { id: 'wc2', name: 'CNC Machine 1' },
  { id: 'wc3', name: 'Assembly Station' },
  { id: 'wc4', name: 'Quality Control' },
  { id: 'wc5', name: 'Packaging Line' }
];

// Helper to get today's date string + offset days
const getDay = (offset: number) => {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  return d.toISOString().split('T')[0];
};

export const WORK_ORDERS: WorkOrder[] = [
  { id: 'wo1', workCenterId: 'wc1', title: 'Order #101', status: 'Complete', startDate: getDay(-2), endDate: getDay(0) },
  { id: 'wo2', workCenterId: 'wc1', title: 'Order #102', status: 'In progress', startDate: getDay(1), endDate: getDay(3) },
  { id: 'wo3', workCenterId: 'wc2', title: 'Order #205', status: 'Blocked', startDate: getDay(-1), endDate: getDay(2) },
  { id: 'wo4', workCenterId: 'wc3', title: 'Order #310', status: 'Open', startDate: getDay(0), endDate: getDay(4) },
  { id: 'wo5', workCenterId: 'wc3', title: 'Order #311', status: 'Open', startDate: getDay(6), endDate: getDay(8) },
];