import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { roundToCents } from '../common/money';
import { CreateOrderDto, OrderItem } from './dto/create-order.dto';
import { GST_RATE } from './pricing.constants';

export interface Order {
  id: number;
  customerName: string;
  items: OrderItem[];
  total: number;
  createdAt: Date;
}

@Injectable()
export class OrdersService {
  private readonly orders: Order[] = [];
  private nextId = 1;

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

  calculateTotal(items: OrderItem[], taxRate: number): number {
    const subtotal = items.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0,
    );
    const tax = subtotal * taxRate;
    return roundToCents(subtotal + tax);
  }

  create(dto: CreateOrderDto): Order {
    this.validateItems(dto.items);

    const order: Order = {
      id: this.nextId++,
      customerName: dto.customerName,
      items: dto.items,
      total: this.calculateTotal(dto.items, GST_RATE),
      createdAt: new Date(),
    };

    this.orders.push(order);
    return order;
  }

  private validateItems(items: OrderItem[]): void {
    const seen = new Set<string>();
    for (const item of items) {
      if (seen.has(item.sku)) {
        throw new BadRequestException(
          `SKU ${item.sku} appears more than once; combine the quantities`,
        );
      }
      seen.add(item.sku);
    }
  }
}
