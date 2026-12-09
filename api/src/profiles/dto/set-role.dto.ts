import { IsEnum } from 'class-validator';
import { UserType } from '../../users/user.entity';

export class SetRoleDto {
  @IsEnum(UserType, { message: 'type must be host or seeker' })
  type!: UserType;
}