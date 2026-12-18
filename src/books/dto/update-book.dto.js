import { Transform } from 'class-transformer';
import {
  IsIn,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
  ValidateIf,
} from 'class-validator';
import { toNumber, trim } from '../../common/transforms';

// Field boleh tidak dikirim, tetapi jika dikirim tidak boleh null atau kosong
const Sometimes = () => ValidateIf((object, value) => value !== undefined);

export class UpdateBookDto {
  @Sometimes()
  @Transform(trim)
  @IsString({ message: 'Judul harus berupa teks' })
  @IsNotEmpty({ message: 'Judul wajib diisi' })
  @MaxLength(200, { message: 'Judul maksimal 200 karakter' })
  judul;

  @Sometimes()
  @Transform(trim)
  @IsString({ message: 'Penulis harus berupa teks' })
  @IsNotEmpty({ message: 'Penulis wajib diisi' })
  @MaxLength(100, { message: 'Penulis maksimal 100 karakter' })
  penulis;

  @Sometimes()
  @Transform(trim)
  @IsString({ message: 'Penerbit harus berupa teks' })
  @IsNotEmpty({ message: 'Penerbit wajib diisi' })
  @MaxLength(100, { message: 'Penerbit maksimal 100 karakter' })
  penerbit;

  @Sometimes()
  @Transform(toNumber)
  @IsInt({ message: 'Tahun terbit harus berupa angka bulat' })
  @Min(1000, { message: 'Tahun terbit minimal 1000' })
  @Max(new Date().getFullYear(), { message: 'Tahun terbit tidak boleh melebihi tahun ini' })
  tahun_terbit;

  @Sometimes()
  @Transform(toNumber)
  @IsInt({ message: 'Stok harus berupa angka bulat' })
  @Min(0, { message: 'Stok tidak boleh negatif' })
  @Max(1000000, { message: 'Stok terlalu besar' })
  stok;

  // Dikirim ReactJS saat mengubah buku (method spoofing)
  @IsOptional()
  @IsIn(['PATCH'])
  _method;
}
