import {
  IsDateString,
  IsInt,
  IsLatitude,
  IsLongitude,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
} from 'class-validator';

export class UpsertPreferencesDto {
  @IsInt() @Min(0) @Max(20000)
  budgetMin!: number;

  @IsInt() @Min(0) @Max(20000)
  budgetMax!: number;

  @IsDateString()
  moveInFrom!: string;

  @IsDateString()
  moveInTo!: string;

  @IsOptional() @IsInt() @Min(1) @Max(24)
  leaseMonths?: number;

  @IsLatitude()
  latitude!: number;

  @IsLongitude()
  longitude!: number;

  @IsInt() @Min(1) @Max(50)
  radiusKm!: number;

  @IsOptional() @IsString() @MaxLength(60)
  areaLabel?: string;
}