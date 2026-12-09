import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { UpsertPreferencesDto } from './dto/upsert-preferences.dto';
import { Preferences } from './preferences.entity';

@Injectable()
export class PreferencesService {
  constructor(
    @InjectRepository(Preferences) private readonly repo: Repository<Preferences>,
  ) {}

  async get(userId: string) {
    const prefs = await this.repo.findOne({ where: { userId } });
    if (!prefs) throw new NotFoundException('Preferences not set yet');
    return this.toResponse(prefs);
  }

  async upsert(userId: string, dto: UpsertPreferencesDto) {
    // Rules that compare two fields can't be single-field decorators
    if (dto.budgetMin > dto.budgetMax) {
      throw new BadRequestException('budgetMin must be less than or equal to budgetMax');
    }
    if (new Date(dto.moveInFrom) > new Date(dto.moveInTo)) {
      throw new BadRequestException('moveInFrom must be on or before moveInTo');
    }

    const { latitude, longitude, ...rest } = dto;
    await this.repo.save({
      userId,
      ...rest,
      location: { type: 'Point', coordinates: [longitude, latitude] }, // lng first!
    });
    return this.get(userId);
  }

  // TEMPORARY: proves the geo search works. Step 5's feed replaces this.
  async nearby(userId: string) {
    return this.repo.query(
      `
      SELECT other."userId",
             other."areaLabel",
             ROUND((ST_Distance(other.location, me.location) / 1000)::numeric, 1) AS "distanceKm"
      FROM preferences me
      JOIN preferences other ON other."userId" <> me."userId"
      WHERE me."userId" = $1
        AND ST_DWithin(other.location, me.location, me."radiusKm" * 1000)
      ORDER BY "distanceKm"
      `,
      [userId],
    );
  }

  // Send lat/lng back to the app instead of raw GeoJSON
  private toResponse(prefs: Preferences) {
    const { location, ...rest } = prefs;
    const [longitude, latitude] = location.coordinates;
    return { ...rest, latitude, longitude };
  }
}