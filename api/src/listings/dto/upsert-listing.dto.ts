import {
  IsBoolean,
  IsDateString,
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  Length,
  Max,
  MaxLength,
  Min,
} from 'class-validator';
import { RoomType } from '../listing.entity';

export class UpsertListingDto {
  @IsString() @Length(3, 80)
  title!: string;

  @IsInt() @Min(0) @Max(20000)
  rent!: number;

  @IsBoolean()
  utilitiesIncluded!: boolean;

  @IsEnum(RoomType)
  roomType!: RoomType;

  @IsBoolean()
  privateBathroom!: boolean;

  @IsBoolean()
  furnished!: boolean;

  @IsDateString()
  availableFrom!: string;

  @IsOptional() @IsInt() @Min(1) @Max(24)
  leaseMonths?: number;

  @IsOptional() @IsString() @MaxLength(1000)
  description?: string;
}