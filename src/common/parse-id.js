import { NotFoundException } from '@nestjs/common';

// id yang bukan bilangan bulat positif dianggap data tidak ditemukan (404)
export function parseId(value, message) {
  const id = Number(value);
  if (!Number.isInteger(id) || id < 1) throw new NotFoundException(message);
  return id;
}
