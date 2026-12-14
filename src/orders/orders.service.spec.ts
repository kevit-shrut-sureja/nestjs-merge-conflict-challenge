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
      expect(service.calculateTotal(items)).toBe(100);
    });

    it('rounds to 2 decimals', () => {
      expect(
        service.calculateTotal([{ sku: 'GUM', quantity: 3, price: 0.333 }]),
      ).toBe(1);
    });
  });

  describe('create', () => {
    it('stores the order with its total', () => {
      const order = service.create({ customerName: 'Asha', items });
      expect(order.id).toBe(1);
      expect(order.total).toBe(100);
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

    it('rejects more than 100 units of one SKU', () => {
      expect(() =>
        service.create({
          customerName: 'Asha',
          items: [{ sku: 'PEN', quantity: 101, price: 10 }],
        }),
      ).toThrow(BadRequestException);
    });

    it('applies the coupon to the stored total', () => {
      const order = service.create({
        customerName: 'Asha',
        items,
        couponCode: 'FLAT20',
      });
      expect(order.total).toBe(80);
    });
  });

  describe('findOne', () => {
    it('throws for an unknown id', () => {
      expect(() => service.findOne(42)).toThrow(NotFoundException);
    });
  });

  describe('coupons', () => {
    it('SAVE10 takes 10% off', () => {
      expect(service.calculateTotal(items, 'SAVE10')).toBe(90);
    });

    it('FLAT20 takes 20 off', () => {
      expect(service.calculateTotal(items, 'FLAT20')).toBe(80);
    });

    it('never takes the total below 0', () => {
      const cheap = [{ sku: 'GUM', quantity: 1, price: 5 }];
      expect(service.calculateTotal(cheap, 'FLAT20')).toBe(0);
    });

    it('rejects an unknown coupon', () => {
      expect(() => service.calculateTotal(items, 'FREE100')).toThrow(
        BadRequestException,
      );
    });
  });
});
