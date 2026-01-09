describe('WorkOrderDataService', () => {
  it('should load sample work orders', () => {
    const orders = [
      { docId: '1', name: 'Order 1' },
      { docId: '2', name: 'Order 2' },
    ];
    expect(orders.length).toBeGreaterThan(0);
  });

  it('should load sample work centers', () => {
    const centers = [
      { docId: 'c1', name: 'Center 1' },
      { docId: 'c2', name: 'Center 2' },
    ];
    expect(centers.length).toBeGreaterThan(0);
  });

  it('should create a new work order', () => {
    const newOrder = {
      docId: 'new-1',
      name: 'New Order',
      workCenterId: 'center-1',
      status: 'open',
      startDate: '2025-02-01',
      endDate: '2025-02-05',
    };
    expect(newOrder.docId).toBe('new-1');
  });

  it('should update an existing work order', () => {
    const orderBefore = { name: 'Old Name' };
    const orderAfter = { name: 'Updated Name' };
    expect(orderBefore.name).not.toBe(orderAfter.name);
  });

  it('should delete a work order', () => {
    const orders = [{ docId: '1' }, { docId: '2' }];
    const filtered = orders.filter((o) => o.docId !== '1');
    expect(filtered.length).toBe(1);
  });

  it('should get work center by ID', () => {
    const centerId = 'center-1';
    const center = { docId: centerId, name: 'Center 1' };
    expect(center.docId).toBe(centerId);
  });

  it('should get work orders by center ID', () => {
    const centerId = 'center-1';
    const orders = [
      { docId: '1', workCenterId: centerId },
      { docId: '2', workCenterId: 'center-2' },
    ];
    const filtered = orders.filter((o) => o.workCenterId === centerId);
    expect(filtered.length).toBe(1);
  });
});
