import { Transform } from 'class-transformer';
import { IsInt, IsISO8601, Matches, Min } from 'class-validator';
import { toNumber } from '../../common/transforms';

export class CreateLoanDto {
  @Transform(toNumber)
  @IsInt({ message: 'Buku wajib dipilih' })
  @Min(1, { message: 'Buku wajib dipilih' })
  book_id;

  @Matches(/^\d{4}-\d{2}-\d{2}$/, { message: 'Tanggal pinjam wajib berformat YYYY-MM-DD' })
  @IsISO8601({ strict: true }, { message: 'Tanggal pinjam tidak valid' })
  tanggal_pinjam;
}
