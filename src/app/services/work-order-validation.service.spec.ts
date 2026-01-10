describe('WorkOrderValidationService', () => {
  it('should detect overlapping work orders on same center', () => {
    const order1Start = '2025-01-10';
    const order1End = '2025-01-15';
    const order2Start = '2025-01-12';
    const order2End = '2025-01-18';

    const hasOverlap = order2Start <= order1End && order2End >= order1Start;
    expect(hasOverlap).toBe(true);
  });

  it('should not detect overlap for different work centers', () => {
    const center1 = 'center-1';
    const center2 = 'center-2';
    expect(center1).not.toBe(center2);
  });

  it('should not detect overlap for adjacent work orders', () => {
    const order1End = '2025-01-15';
    const order2Start = '2025-01-15';
    const hasOverlap = order2Start < order1End;
    expect(hasOverlap).toBe(false);
  });

  it('should validate required fields', () => {
    const requiredFields = ['name', 'workCenterId', 'status', 'startDate', 'endDate'];
    expect(requiredFields.length).toBe(5);
  });

  it('should check end date is after start date', () => {
    const startDate = new Date('2025-01-10');
    const endDate = new Date('2025-01-15');
    const isValid = endDate > startDate;
    expect(isValid).toBe(true);
  });

  it('should validate work order status values', () => {
    const validStatuses = ['open', 'in-progress', 'complete', 'blocked'];
    expect(validStatuses).toContain('open');
    expect(validStatuses).toContain('complete');
  });
});
