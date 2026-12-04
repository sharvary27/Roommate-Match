import { IsEnum, IsUUID } from 'class-validator';
import { SwipeDirection } from '../swipe.entity';

export class SwipeDto {
  @IsUUID()
  targetId!: string;

  @IsEnum(SwipeDirection, { message: 'direction must be like or pass' })
  direction!: SwipeDirection;
}