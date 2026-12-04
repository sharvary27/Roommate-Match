import { IsInt, IsOptional, IsString, Length, Max, MaxLength, Min } from 'class-validator';

export class UpsertProfileDto {
  @IsString()
  @Length(1, 50)
  name!: string;

  @IsInt()
  @Min(18)
  @Max(99)
  age?: number;

  @IsOptional()
  @IsString()
  @MaxLength(30)
  gender?: string;

  @IsOptional()
  @IsString()
  @MaxLength(60)
  occupation?: string;

  @IsOptional()
  @IsString()
  @MaxLength(80)
  school?: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  bio?: string;
}