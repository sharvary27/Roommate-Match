import { IsEmail, Matches, MinLength } from 'class-validator';

export class SignupDto {
  @IsEmail()
  @Matches(/\.edu$/i, { message: 'Please use your .edu email' })
  email!: string;

  @MinLength(8)
  password!: string;
}