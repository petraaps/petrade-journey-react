import { IsEmail, IsString, MaxLength, MinLength } from 'class-validator';

class CredentialsDto {
  @IsEmail({}, { message: 'Email tidak valid.' })
  email!: string;
}

export class LoginDto extends CredentialsDto {
  @IsString()
  @MinLength(1, { message: 'Kata sandi wajib diisi.' })
  @MaxLength(72, { message: 'Kata sandi maksimal 72 karakter.' })
  password!: string;
}

export class RegisterDto extends CredentialsDto {
  @IsString()
  @MinLength(8, { message: 'Kata sandi minimal 8 karakter.' })
  @MaxLength(72, { message: 'Kata sandi maksimal 72 karakter.' })
  password!: string;
}
