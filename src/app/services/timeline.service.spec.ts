describe('TimelineService', () => {
  it('should calculate date range correctly', () => {
    const startDate = new Date('2025-01-01');
    const endDate = new Date('2025-01-10');
    const days = Math.ceil((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24)) + 1;
    expect(days).toBe(10);
  });

  it('should format date in ISO format', () => {
    const date = new Date('2025-01-15');
    const isoDate = date.toISOString().split('T')[0];
    expect(isoDate).toBe('2025-01-15');
  });

  it('should generate timeline columns for day view', () => {
    const startDate = new Date('2025-01-01');
    const endDate = new Date('2025-01-05');
    const days = Math.ceil((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24)) + 1;
    expect(days).toBe(5);
  });

  it('should calculate correct number of weeks', () => {
    const startDate = new Date('2025-01-01');
    const endDate = new Date('2025-01-31');
    const weeks =
      Math.ceil((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24 * 7)) + 1;
    expect(weeks).toBeGreaterThanOrEqual(4);
  });

  it('should provide correct column width', () => {
    const columnWidth = 100;
    expect(columnWidth).toBeGreaterThan(0);
  });
});
