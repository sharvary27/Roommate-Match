import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { UserType } from '../users/user.entity';
import { UsersService } from '../users/users.service';
import { UpsertProfileDto } from './dto/upsert-profile.dto';
import { Profile } from './profile.entity';

@Injectable()
export class ProfilesService {
  constructor(
    @InjectRepository(Profile) private readonly repo: Repository<Profile>,
    private readonly users: UsersService,
  ) {}

  async setRole(userId: string, type: UserType) {
    await this.users.update(userId, { type });
    return this.users.findById(userId);
  }

  async get(userId: string) {
    const profile = await this.repo.findOne({ where: { userId } });
    if (!profile) throw new NotFoundException('Profile not created yet');
    return profile;
  }

  async upsert(userId: string, dto: UpsertProfileDto) {
    // save() with the primary key set: inserts if missing, updates if it exists
    await this.repo.save({ userId, ...dto });
    return this.get(userId);
  }
}