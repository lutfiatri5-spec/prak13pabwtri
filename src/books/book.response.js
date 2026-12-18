// Bentuk data buku yang dibaca ReactJS
export function toBookResponse(book, appUrl) {
  return {
    id: book.id,
    judul: book.judul,
    penulis: book.penulis,
    penerbit: book.penerbit,
    tahun_terbit: book.tahun_terbit,
    stok: book.stok,
    cover: book.cover,
    cover_url: book.cover_path ? `${appUrl}/api/books/${book.id}/cover` : null,
    created_at: book.created_at,
    updated_at: book.updated_at,
  };
}
