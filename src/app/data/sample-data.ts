/**
 * Sample data for Work Order Timeline
 * Demonstrates 8 work centers and 24 work orders with all status types
 */

import { WorkCenterDocument, WorkOrderDocument } from '../models';

/**
 * Sample Work Centers
 */
export const SAMPLE_WORK_CENTERS: WorkCenterDocument[] = [
  {
    docId: 'wc-001',
    docType: 'workCenter',
    data: { name: 'Extrusion Line A' },
  },
  {
    docId: 'wc-002',
    docType: 'workCenter',
    data: { name: 'CNC Machine 1' },
  },
  {
    docId: 'wc-003',
    docType: 'workCenter',
    data: { name: 'Assembly Station' },
  },
  {
    docId: 'wc-004',
    docType: 'workCenter',
    data: { name: 'Quality Control' },
  },
  {
    docId: 'wc-005',
    docType: 'workCenter',
    data: { name: 'Packaging Line' },
  },
  {
    docId: 'wc-006',
    docType: 'workCenter',
    data: { name: 'Welding Station' },
  },
  {
    docId: 'wc-007',
    docType: 'workCenter',
    data: { name: 'Laser Cutting' },
  },
  {
    docId: 'wc-008',
    docType: 'workCenter',
    data: { name: 'Painting Booth' },
  },
];

/**
 * Sample Work Orders
 * Demonstrates:
 * - Multiple orders on same work center (non-overlapping)
 * - All 4 status types
 * - Various date ranges
 * - 24 orders across 8 work centers
 */
export const SAMPLE_WORK_ORDERS: WorkOrderDocument[] = [
  // Extrusion Line A - 3 orders
  {
    docId: 'wo-001',
    docType: 'workOrder',
    data: {
      name: 'Batch P-2501',
      workCenterId: 'wc-001',
      status: 'complete',
      startDate: '2025-12-24',
      endDate: '2025-12-28',
    },
  },
  {
    docId: 'wo-002',
    docType: 'workOrder',
    data: {
      name: 'Batch P-2502',
      workCenterId: 'wc-001',
      status: 'in-progress',
      startDate: '2026-01-02',
      endDate: '2026-01-10',
    },
  },
  {
    docId: 'wo-003',
    docType: 'workOrder',
    data: {
      name: 'Batch P-2503',
      workCenterId: 'wc-001',
      status: 'open',
      startDate: '2026-01-12',
      endDate: '2026-01-20',
    },
  },

  // CNC Machine 1 - 3 orders
  {
    docId: 'wo-004',
    docType: 'workOrder',
    data: {
      name: 'Part C-5501',
      workCenterId: 'wc-002',
      status: 'open',
      startDate: '2026-01-09',
      endDate: '2026-01-15',
    },
  },
  {
    docId: 'wo-005',
    docType: 'workOrder',
    data: {
      name: 'Part C-5502',
      workCenterId: 'wc-002',
      status: 'in-progress',
      startDate: '2026-01-05',
      endDate: '2026-01-12',
    },
  },
  {
    docId: 'wo-006',
    docType: 'workOrder',
    data: {
      name: 'Part C-5503',
      workCenterId: 'wc-002',
      status: 'blocked',
      startDate: '2026-01-16',
      endDate: '2026-01-22',
    },
  },

  // Assembly Station - 3 orders
  {
    docId: 'wo-007',
    docType: 'workOrder',
    data: {
      name: 'Assembly A-1001',
      workCenterId: 'wc-003',
      status: 'in-progress',
      startDate: '2026-01-04',
      endDate: '2026-01-09',
    },
  },
  {
    docId: 'wo-008',
    docType: 'workOrder',
    data: {
      name: 'Assembly A-1002',
      workCenterId: 'wc-003',
      status: 'open',
      startDate: '2026-01-12',
      endDate: '2026-01-19',
    },
  },
  {
    docId: 'wo-009',
    docType: 'workOrder',
    data: {
      name: 'Assembly A-1003',
      workCenterId: 'wc-003',
      status: 'complete',
      startDate: '2025-12-20',
      endDate: '2025-12-26',
    },
  },

  // Quality Control - 3 orders
  {
    docId: 'wo-010',
    docType: 'workOrder',
    data: {
      name: 'Inspection QC-8801',
      workCenterId: 'wc-004',
      status: 'blocked',
      startDate: '2025-12-31',
      endDate: '2026-01-08',
    },
  },
  {
    docId: 'wo-011',
    docType: 'workOrder',
    data: {
      name: 'Inspection QC-8802',
      workCenterId: 'wc-004',
      status: 'open',
      startDate: '2026-01-10',
      endDate: '2026-01-17',
    },
  },
  {
    docId: 'wo-012',
    docType: 'workOrder',
    data: {
      name: 'Inspection QC-8803',
      workCenterId: 'wc-004',
      status: 'complete',
      startDate: '2025-12-15',
      endDate: '2025-12-22',
    },
  },

  // Packaging Line - 3 orders
  {
    docId: 'wo-013',
    docType: 'workOrder',
    data: {
      name: 'Pack Order PKG-3301',
      workCenterId: 'wc-005',
      status: 'complete',
      startDate: '2025-12-18',
      endDate: '2025-12-20',
    },
  },
  {
    docId: 'wo-014',
    docType: 'workOrder',
    data: {
      name: 'Pack Order PKG-3302',
      workCenterId: 'wc-005',
      status: 'in-progress',
      startDate: '2026-01-06',
      endDate: '2026-01-13',
    },
  },
  {
    docId: 'wo-015',
    docType: 'workOrder',
    data: {
      name: 'Pack Order PKG-3303',
      workCenterId: 'wc-005',
      status: 'open',
      startDate: '2026-01-18',
      endDate: '2026-01-25',
    },
  },

  // Welding Station - 3 orders
  {
    docId: 'wo-016',
    docType: 'workOrder',
    data: {
      name: 'Weld Subassembly W-4401',
      workCenterId: 'wc-006',
      status: 'open',
      startDate: '2026-01-14',
      endDate: '2026-01-21',
    },
  },
  {
    docId: 'wo-017',
    docType: 'workOrder',
    data: {
      name: 'Weld Subassembly W-4402',
      workCenterId: 'wc-006',
      status: 'in-progress',
      startDate: '2026-01-07',
      endDate: '2026-01-14',
    },
  },
  {
    docId: 'wo-018',
    docType: 'workOrder',
    data: {
      name: 'Weld Subassembly W-4403',
      workCenterId: 'wc-006',
      status: 'blocked',
      startDate: '2026-01-22',
      endDate: '2026-01-29',
    },
  },

  // Laser Cutting - 3 orders
  {
    docId: 'wo-019',
    docType: 'workOrder',
    data: {
      name: 'Laser Cut LC-6601',
      workCenterId: 'wc-007',
      status: 'complete',
      startDate: '2025-12-28',
      endDate: '2026-01-02',
    },
  },
  {
    docId: 'wo-020',
    docType: 'workOrder',
    data: {
      name: 'Laser Cut LC-6602',
      workCenterId: 'wc-007',
      status: 'open',
      startDate: '2026-01-10',
      endDate: '2026-01-16',
    },
  },
  {
    docId: 'wo-021',
    docType: 'workOrder',
    data: {
      name: 'Laser Cut LC-6603',
      workCenterId: 'wc-007',
      status: 'in-progress',
      startDate: '2026-01-03',
      endDate: '2026-01-10',
    },
  },

  // Painting Booth - 3 orders
  {
    docId: 'wo-022',
    docType: 'workOrder',
    data: {
      name: 'Paint Job PT-7701',
      workCenterId: 'wc-008',
      status: 'in-progress',
      startDate: '2026-01-08',
      endDate: '2026-01-14',
    },
  },
  {
    docId: 'wo-023',
    docType: 'workOrder',
    data: {
      name: 'Paint Job PT-7702',
      workCenterId: 'wc-008',
      status: 'blocked',
      startDate: '2026-01-15',
      endDate: '2026-01-22',
    },
  },
  {
    docId: 'wo-024',
    docType: 'workOrder',
    data: {
      name: 'Paint Job PT-7703',
      workCenterId: 'wc-008',
      status: 'open',
      startDate: '2026-01-25',
      endDate: '2026-02-01',
    },
  },
] as any;
