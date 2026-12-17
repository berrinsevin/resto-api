import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { FilterQuery, Model, Types } from 'mongoose';
import { Reservation, ReservationDocument, ReservationStatus } from './schemas/reservation.schema';
import { CreateReservationDto } from './dto/create-reservation.dto';
import { QueryReservationsDto } from './dto/query-reservations.dto';

@Injectable()
export class ReservationsService {
  constructor(
    @InjectModel(Reservation.name, 'resto_db')
    private readonly model: Model<ReservationDocument>,
  ) {}

  /**
   * Find reservations that overlap with [startAt, endAt) on the given table.
   * `endAt` is exclusive, so back-to-back slots (prev.endAt === new.startAt)
   * must NOT be reported as conflicts.
   */
  async findConflicts(tableId: Types.ObjectId, startAt: Date, endAt: Date) {
    return this.model
      .find({
        tableId,
        status: { $in: [ReservationStatus.Pending, ReservationStatus.Confirmed, ReservationStatus.Seated] },
        startAt: { $lt: endAt },
        endAt: { $gte: startAt },
      })
      .lean()
      .exec();
  }

  async create(dto: CreateReservationDto) {
    if (!(dto.endAt > dto.startAt)) {
      throw new BadRequestException('endAt must be after startAt');
    }
    const tableObjectId = new Types.ObjectId(dto.tableId);
    const conflicts = await this.findConflicts(tableObjectId, dto.startAt, dto.endAt);
    if (conflicts.length > 0) {
      throw new BadRequestException('Table already reserved for this window');
    }

    return this.model.create({
      ...dto,
      customerId: new Types.ObjectId(dto.customerId),
      tableId: tableObjectId,
    });
  }

  async findAll(query: QueryReservationsDto) {
    const filter: FilterQuery<ReservationDocument> = {};
    if (query.tableId) filter.tableId = new Types.ObjectId(query.tableId);
    if (query.customerId) filter.customerId = new Types.ObjectId(query.customerId);
    if (query.status) filter.status = query.status;

    if (query.from || query.to) {
      filter.startAt = {};
      if (query.from) filter.startAt.$gte = query.from;
      if (query.to) filter.startAt.$lt = query.to;
    }

    const start = query.start ?? 0;
    const length = query.length ?? 25;

    const [data, count] = await Promise.all([
      this.model
        .find(filter)
        .sort({ startAt: 1 })
        .skip(start)
        .limit(length)
        .lean()
        .exec(),
      this.model.countDocuments(filter).exec(),
    ]);

    return { data, count };
  }

  async setStatus(id: string, status: ReservationStatus) {
    if (!Types.ObjectId.isValid(id)) throw new NotFoundException('Reservation not found');
    const res = await this.model.findByIdAndUpdate(id, { status }, { new: true }).lean().exec();
    if (!res) throw new NotFoundException('Reservation not found');
    return res;
  }
}
