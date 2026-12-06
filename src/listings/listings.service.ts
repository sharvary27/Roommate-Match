import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { UserType } from '../users/user.entity';
import { UsersService } from '../users/users.service';
import { UpsertListingDto } from './dto/upsert-listing.dto';
import { Listing } from './listing.entity';

@Injectable()
export class ListingsService {
  constructor(
    @InjectRepository(Listing) private readonly repo: Repository<Listing>,
    private readonly users: UsersService,
  ) {}

  async get(hostId: string) {
    const listing = await this.repo.findOne({ where: { hostId } });
    if (!listing) throw new NotFoundException('No listing yet');
    return listing;
  }

  async upsert(hostId: string, dto: UpsertListingDto) {
    await this.assertHost(hostId);
    await this.repo.save({ hostId, ...dto });
    return this.get(hostId);
  }

  async remove(hostId: string) {
    await this.repo.delete({ hostId });
    return { message: 'Listing removed' };
  }

  private async assertHost(userId: string) {
    const user = await this.users.findById(userId);
    if (user?.type !== UserType.HOST) {
      throw new ForbiddenException('Only hosts can create a listing');
    }
  }
}