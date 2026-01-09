/**
 * Application Labels Configuration
 * Centralized labels and text strings for the entire application
 * Each feature/section has its own exported constant
 */

// ===== Work Order Panel Labels =====
export const WORK_ORDER_PANEL_LABELS = {
  // Header
  header: {
    createTitle: 'Create Work Order',
    editTitle: 'Edit Work Order',
    subtitle: 'Specify the dates, name and status for this order',
  },

  // Buttons
  buttons: {
    cancel: 'Cancel',
    create: 'Create',
    save: 'Save',
    saving: 'Saving...',
  },

  // Form Fields
  fields: {
    name: 'Work Order Name',
    status: 'Status',
    endDate: 'End date',
    startDate: 'Start date',
  },

  // Form Field Placeholders
  placeholders: {
    name: 'e.g., Batch P-2501',
    status: 'Select status',
  },

  // Validation Error Messages
  errors: {
    fixErrors: 'Please fix the errors above',
    nameRequired: 'Work order name is required',
    nameMinLength: 'Name must be at least 2 characters',
    endDateRequired: 'End date is required',
    endDateBeforeStart: 'End date must be after start date',
    startDateRequired: 'Start date is required',
    overlapError: 'This work order overlaps with an existing order on the same work center',
  },
};

// ===== Timeline Labels =====
export const TIMELINE_LABELS = {
  header: {
    title: 'Work Orders',
    timescaleLabel: 'Timescale',
  },
  timescale: {
    day: 'Day',
    week: 'Week',
    month: 'Month',
  },
  panel: {
    workCentersTitle: 'Work Centers',
  },
  tooltip: {
    clickToAddDates: 'Click to add dates to',
  },
};

// ===== Dashboard Labels =====
// export const DASHBOARD_LABELS = { ... };

// ===== Common Labels =====
// export const COMMON_LABELS = { ... };
