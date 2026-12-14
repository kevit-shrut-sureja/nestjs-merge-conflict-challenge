import { BadRequestException, NotFoundException } from '@nestjs/common';
import { OrdersService } from './orders.service';

describe('OrdersService', () => {
  let service: OrdersService;

  const items = [
    { sku: 'PEN', quantity: 2, price: 10 },
    { sku: 'BOOK', quantity: 1, price: 80 },
  ];

  beforeEach(() => {
    service = new OrdersService();
  });

  describe('calculateTotal', () => {
    it('adds up price x quantity of every item', () => {
      expect(service.calculateTotal(items, 0)).toBe(100);
    });

    it('rounds to 2 decimals', () => {
      expect(
        service.calculateTotal([{ sku: 'GUM', quantity: 3, price: 0.333 }], 0),
      ).toBe(1);
    });
  });

  describe('create', () => {
    it('stores the order with its total including 18% GST', () => {
      const order = service.create({ customerName: 'Asha', items });
      expect(order.id).toBe(1);
      expect(order.total).toBe(118);
      expect(service.findOne(1)).toBe(order);
    });

    it('rejects the same SKU twice', () => {
      expect(() =>
        service.create({
          customerName: 'Asha',
          items: [items[0], items[0]],
        }),
      ).toThrow(BadRequestException);
    });
  });

  describe('findOne', () => {
    it('throws for an unknown id', () => {
      expect(() => service.findOne(42)).toThrow(NotFoundException);
    });
  });

  describe('GST', () => {
    it('adds tax on top of the subtotal', () => {
      expect(service.calculateTotal(items, 0.18)).toBe(118);
    });

    it('rounds the tax to 2 decimals', () => {
      expect(
        service.calculateTotal(
          [{ sku: 'PEN', quantity: 1, price: 9.99 }],
          0.18,
        ),
      ).toBe(11.79);
    });
  });
});
