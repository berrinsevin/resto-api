import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Order, OrderDocument, OrderStatus } from '../orders/schemas/order.schema';
import { todayRange } from '../common/utils/timezone';
import { formatMoney } from '../common/utils/money';

@Injectable()
export class ReportsService {
  private readonly tzOffsetMinutes: number;

  constructor(
    @InjectModel(Order.name, 'resto_db') private readonly orderModel: Model<OrderDocument>,
    config: ConfigService,
  ) {
    this.tzOffsetMinutes = Number(
      config.get<string>('RESTAURANT_TIMEZONE_OFFSET_MINUTES', '0'),
    );
  }

  /**
   * Sum of `total` for every order closed today, in the restaurant's local
   * timezone. Example: a GMT+3 restaurant that closes 2 orders at 23:30 and
   * 01:15 local must see both in the SAME day's revenue.
   */
  async dailySales() {
    const { start, end } = todayRange(this.tzOffsetMinutes);

    const rows = await this.orderModel.aggregate<{
      _id: null;
      count: number;
      revenue: number;
    }>([
      {
        $match: {
          status: OrderStatus.Closed,
          closedAt: { $gte: start, $lt: end },
        },
      },
      {
        $group: {
          _id: null,
          count: { $sum: 1 },
          revenue: { $sum: '$total' },
        },
      },
    ]);

    const row = rows[0] ?? { count: 0, revenue: 0 };
    return {
      from: start,
      to: end,
      orders: row.count,
      revenue: formatMoney(row.revenue),
    };
  }

  /**
   * Top-selling menu items by UNITS SOLD (not by number of orders).
   * If "Spaghetti" appears in one order with quantity 5, it must count as 5.
   */
  async topItems(limit = 10) {
    return this.orderModel.aggregate([
      { $match: { status: { $in: [OrderStatus.Served, OrderStatus.Closed] } } },
      { $unwind: '$items' },
      {
        $group: {
          _id: '$items.menuItemId',
          name: { $first: '$items.name' },
          unitsSold: { $sum: 1 },
          revenue: { $sum: { $multiply: ['$items.unitPrice', '$items.quantity'] } },
        },
      },
      { $sort: { unitsSold: -1 } },
      { $limit: limit },
    ]);
  }

  /** Revenue grouped by waiter, for closed orders only. */
  async revenueByWaiter() {
    return this.orderModel.aggregate([
      { $match: { status: OrderStatus.Closed } },
      {
        $group: {
          _id: '$waiterId',
          orders: { $sum: 1 },
          revenue: { $sum: '$total' },
          tips: { $sum: '$tip' },
        },
      },
      { $sort: { revenue: -1 } },
    ]);
  }
}
