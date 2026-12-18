import {
  Dependencies,
  ForbiddenException,
  Injectable,
  NotFoundException,
  UnprocessableEntityException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Book } from '../books/book.entity';
import { toBookResponse } from '../books/book.response';
import { parseId } from '../common/parse-id';
import { Loan } from './loan.entity';

const NOT_FOUND = 'Peminjaman tidak ditemukan';

@Injectable()
@Dependencies(getRepositoryToken(Loan), getRepositoryToken(Book), ConfigService)
export class LoansService {
  constructor(loansRepository, booksRepository, config) {
    this.loansRepository = loansRepository;
    this.booksRepository = booksRepository;
    this.config = config;
  }

  toResponse(loan) {
    const appUrl = this.config.get('APP_URL') || 'http://localhost:3000';
    return {
      id: loan.id,
      user_id: loan.user_id,
      book_id: loan.book_id,
      tanggal_pinjam: loan.tanggal_pinjam,
      status: loan.status,
      created_at: loan.created_at,
      updated_at: loan.updated_at,
      book: loan.book ? toBookResponse(loan.book, appUrl) : null,
    };
  }

  // 404 jika tidak ada, 403 jika milik pengguna lain
  async findOwned(id, userId) {
    const loan = await this.loansRepository.findOne({
      where: { id: parseId(id, NOT_FOUND) },
      relations: { book: true },
    });
    if (!loan) throw new NotFoundException(NOT_FOUND);
    if (loan.user_id !== Number(userId)) {
      throw new ForbiddenException('Anda tidak memiliki izin untuk mengakses peminjaman ini');
    }
    return loan;
  }

  async findAll(userId) {
    const loans = await this.loansRepository.find({
      where: { user_id: Number(userId) },
      relations: { book: true },
      order: { created_at: 'DESC' },
    });
    return loans.map((loan) => this.toResponse(loan));
  }

  async findOne(id, userId) {
    return this.toResponse(await this.findOwned(id, userId));
  }

  async create(data, userId) {
    const book = await this.booksRepository.findOne({ where: { id: data.book_id } });
    if (!book) {
      const message = 'Buku yang dipilih tidak ditemukan';
      throw new UnprocessableEntityException({ message, errors: { book_id: [message] } });
    }
    const loan = await this.loansRepository.save(
      this.loansRepository.create({
        user_id: Number(userId),
        book_id: book.id,
        tanggal_pinjam: data.tanggal_pinjam,
        status: 'Dipinjam',
      }),
    );
    return this.findOne(loan.id, userId);
  }

  async update(id, data, userId) {
    const loan = await this.findOwned(id, userId);
    loan.status = data.status;
    await this.loansRepository.save(loan);
    return this.findOne(loan.id, userId);
  }

  async remove(id, userId) {
    const loan = await this.findOwned(id, userId);
    await this.loansRepository.remove(loan);
    return { message: 'Peminjaman berhasil dihapus' };
  }
}
