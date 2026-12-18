import { IsIn } from 'class-validator';

export class UpdateLoanDto {
  @IsIn(['Dipinjam', 'Dikembalikan'], { message: 'Status harus Dipinjam atau Dikembalikan' })
  status;
}
