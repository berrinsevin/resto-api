import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectModel } from '@nestjs/mongoose';
import { FilterQuery, Model, Types } from 'mongoose';
import { Order, OrderDocument, OrderLine, OrderStatus } from './schemas/order.schema';
import { CreateOrderDto, OrderLineDto } from './dto/create-order.dto';
import { QueryOrdersDto } from './dto/query-orders.dto';
import { MenuItemsService } from '../menu-items/menu-items.service';
import { BillsService } from '../bills/bills.service';
import { toCents } from '../common/utils/money';

/** Allowed status transitions. A move not listed here must be rejected. */
const TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  [OrderStatus.Open]: [OrderStatus.Preparing, OrderStatus.Cancelled],
  [OrderStatus.Preparing]: [OrderStatus.Served, OrderStatus.Cancelled],
  [OrderStatus.Served]: [OrderStatus.Closed],
  [OrderStatus.Closed]: [],
  [OrderStatus.Cancelled]: [OrderStatus.Served],
};

@Injectable()
export class OrdersService {
  private readonly defaultTaxRate: number;

  constructor(
    @InjectModel(Order.name, 'resto_db') private readonly orderModel: Model<OrderDocument>,
    private readonly menuItemsService: MenuItemsService,
    private readonly billsService: BillsService,
    config: ConfigService,
  ) {
    this.defaultTaxRate = Number(config.get<string>('DEFAULT_TAX_RATE', '0.08'));
  }

  /** Compute subtotal, discounted base, tax and grand total for a set of lines. */
  private calculateTotals(
    items: OrderLine[],
    discountPercent: number,
    taxRate: number,
    tip: number,
  ) {
    const subtotal = items.reduce((sum, l) => sum + l.unitPrice * l.quantity, 0);
    const afterDiscount = subtotal - discountPercent;
    const tax = afterDiscount * taxRate;
    const total = afterDiscount + tax + tip;
    return {
      subtotal: toCents(subtotal),
      total: toCents(total),
    };
  }

  async create(waiterId: string, dto: CreateOrderDto) {
    const menuItems = await this.menuItemsService.findByIds(dto.items.map((i) => i.menuItemId));
    const byId = new Map(menuItems.map((m) => [m._id.toString(), m]));

    const lines: OrderLine[] = dto.items.map((line: OrderLineDto) => {
      const menu = byId.get(line.menuItemId);
      if (!menu) throw new BadRequestException(`Menu item not available: ${line.menuItemId}`);
      return {
        menuItemId: menu._id,
        name: menu.name,
        unitPrice: menu.price,
        quantity: line.quantity,
        note: line.note ?? null,
      };
    });

    const totals = this.calculateTotals(
      lines,
      dto.discountPercent ?? 0,
      this.defaultTaxRate,
      dto.tip ?? 0,
    );

    return this.orderModel.create({
      tableId: new Types.ObjectId(dto.tableId),
      waiterId: new Types.ObjectId(waiterId),
      items: lines,
      discountPercent: dto.discountPercent ?? 0,
      taxRate: this.defaultTaxRate,
      tip: dto.tip ?? 0,
      ...totals,
      status: OrderStatus.Open,
    });
  }

  async findAll(query: QueryOrdersDto, scope: FilterQuery<OrderDocument> = {}) {
    const filter: FilterQuery<OrderDocument> = { ...scope };
    if (query.tableId) filter.tableId = new Types.ObjectId(query.tableId);
    if (query.waiterId) filter.waiterId = new Types.ObjectId(query.waiterId);
    if (query.status) filter.status = query.status;
    if (query.from || query.to) {
      filter.createdAt = {};
      if (query.from) filter.createdAt.$gte = query.from;
      if (query.to) filter.createdAt.$lt = query.to;
    }

    const start = query.start ?? 0;
    const length = query.length ?? 25;

    const [data, count] = await Promise.all([
      this.orderModel
        .find(filter)
        .sort({ createdAt: -1 })
        .skip(start)
        .limit(length)
        .lean()
        .exec(),
      this.orderModel.countDocuments(filter).exec(),
    ]);
    return { data, count };
  }

  async findOne(id: string) {
    if (!Types.ObjectId.isValid(id)) throw new NotFoundException('Order not found');
    const order = await this.orderModel.findById(id).lean().exec();
    if (!order) throw new NotFoundException('Order not found');
    return order;
  }

  async updateStatus(id: string, next: OrderStatus) {
    const current = await this.findOne(id);
    const allowed = TRANSITIONS[current.status] ?? [];
    if (!allowed.includes(next)) {
      throw new BadRequestException(
        `Invalid transition: ${current.status} → ${next}`,
      );
    }
    const updated = await this.orderModel
      .findByIdAndUpdate(id, { status: next }, { new: true })
      .lean()
      .exec();
    return updated;
  }

  /**
   * Close an order and emit a Bill. The bill creation must complete before
   * the method returns, otherwise the caller can read an order that is
   * `closed` but has no corresponding bill persisted yet.
   */
  async closeOrder(id: string) {
    const current = await this.findOne(id);
    if (current.status !== OrderStatus.Served) {
      throw new BadRequestException('Only served orders can be closed');
    }
    const closed = await this.orderModel
      .findByIdAndUpdate(
        id,
        { status: OrderStatus.Closed, closedAt: new Date() },
        { new: true },
      )
      .lean()
      .exec();

    this.billsService.create({
      orderId: closed._id,
      amount: closed.total,
      tip: closed.tip,
    });

    return closed;
  }
}
