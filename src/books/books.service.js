import { Dependencies, Injectable, NotFoundException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { getRepositoryToken } from '@nestjs/typeorm';
import { existsSync } from 'node:fs';
import { parseId } from '../common/parse-id';
import { Book } from './book.entity';
import { toBookResponse } from './book.response';
import { deleteStoredFile } from './upload.config';

const NOT_FOUND = 'Buku tidak ditemukan';
const EDITABLE = ['judul', 'penulis', 'penerbit', 'tahun_terbit', 'stok'];

@Injectable()
@Dependencies(getRepositoryToken(Book), ConfigService)
export class BooksService {
  constructor(booksRepository, config) {
    this.booksRepository = booksRepository;
    this.config = config;
  }

  toResponse(book) {
    return toBookResponse(book, this.config.get('APP_URL') || 'http://localhost:3000');
  }

  async findEntity(id) {
    const book = await this.booksRepository.findOne({ where: { id: parseId(id, NOT_FOUND) } });
    if (!book) throw new NotFoundException(NOT_FOUND);
    return book;
  }

  async findAll() {
    const books = await this.booksRepository.find({ order: { created_at: 'DESC' } });
    return books.map((book) => this.toResponse(book));
  }

  async findOne(id) {
    return this.toResponse(await this.findEntity(id));
  }

  async create(data, file) {
    const book = this.booksRepository.create({
      judul: data.judul,
      penulis: data.penulis,
      penerbit: data.penerbit,
      tahun_terbit: data.tahun_terbit,
      stok: data.stok,
      cover: file ? file.originalname : null,
      cover_path: file ? file.path : null,
    });
    const saved = await this.booksRepository.save(book);
    return this.findOne(saved.id);
  }

  async update(id, data, file) {
    const book = await this.findEntity(id);
    for (const field of EDITABLE) {
      if (data[field] !== undefined) book[field] = data[field];
    }

    const oldPath = book.cover_path;
    if (file) {
      book.cover = file.originalname;
      book.cover_path = file.path;
    }
    await this.booksRepository.save(book);
    if (file) deleteStoredFile(oldPath); // sampul lama dihapus setelah data tersimpan

    return this.findOne(book.id);
  }

  async remove(id) {
    const book = await this.findEntity(id);
    const coverPath = book.cover_path;
    await this.booksRepository.remove(book);
    deleteStoredFile(coverPath);
    return { message: 'Buku berhasil dihapus' };
  }

  async findCover(id) {
    const book = await this.findEntity(id);
    if (!book.cover_path || !existsSync(book.cover_path)) {
      throw new NotFoundException('Sampul tidak ditemukan');
    }
    return book;
  }
}
