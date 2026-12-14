import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { roundToCents } from '../common/money';
import { CreateOrderDto, OrderItem } from './dto/create-order.dto';
import { discountFor, findCoupon } from './coupons';

export interface Order {
  id: number;
  customerName: string;
  items: OrderItem[];
  total: number;
  createdAt: Date;
}

const MAX_QUANTITY_PER_SKU = 100;

@Injectable()
export class OrdersService {
  private readonly orders: Order[] = [];
  private nextId = 1;

  private validateItems(items: OrderItem[]): void {
    const seen = new Set<string>();
    for (const item of items) {
      if (seen.has(item.sku)) {
        throw new BadRequestException(
          `SKU ${item.sku} appears more than once; combine the quantities`,
        );
      }
      if (item.quantity > MAX_QUANTITY_PER_SKU) {
        throw new BadRequestException(
          `At most ${MAX_QUANTITY_PER_SKU} units of ${item.sku} per order`,
        );
      }
      seen.add(item.sku);
    }
  }

  findAll(): Order[] {
    return this.orders;
  }

  findOne(id: number): Order {
    const order = this.orders.find((o) => o.id === id);
    if (!order) {
      throw new NotFoundException(`Order ${id} not found`);
    }
    return order;
  }

  calculateTotal(items: OrderItem[], couponCode?: string): number {
    const subtotal = items.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0,
    );
    if (!couponCode) {
      return roundToCents(subtotal);
    }
    const coupon = findCoupon(couponCode);
    if (!coupon) {
      throw new BadRequestException(`Unknown coupon code ${couponCode}`);
    }
    return roundToCents(subtotal - discountFor(coupon, subtotal));
  }

  create(dto: CreateOrderDto): Order {
    this.validateItems(dto.items);

    const order: Order = {
      id: this.nextId++,
      customerName: dto.customerName,
      items: dto.items,
      total: this.calculateTotal(dto.items, dto.couponCode),
      createdAt: new Date(),
    };

    this.orders.push(order);
    return order;
  }
}
