import { Controller, Get } from '@nestjs/common';
import { DataSource } from 'typeorm';

@Controller()
export class AppController {
  constructor(private readonly db: DataSource) {}

  @Get('health')
  async health() {
    const [row] = await this.db.query('SELECT postgis_version() AS postgis');
    return { status: 'ok', postgis: row.postgis };
  }
}