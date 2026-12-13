import { Transform } from 'class-transformer';
import { IsString, MaxLength, MinLength } from 'class-validator';

export class TradeDraftDto {
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim() : value,
  )
  @IsString({ message: 'Catatan trade harus berupa teks.' })
  @MinLength(1, { message: 'Catatan trade wajib diisi.' })
  @MaxLength(1500, { message: 'Catatan trade maksimal 1500 karakter.' })
  text: string;
}
