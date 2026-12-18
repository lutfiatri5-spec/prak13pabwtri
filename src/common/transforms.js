// Menghapus spasi di awal dan akhir teks
export const trim = ({ value }) => (typeof value === 'string' ? value.trim() : value);

// FormData mengirim angka sebagai teks. Teks kosong tidak boleh dianggap 0.
export const toNumber = ({ value }) => {
  if (typeof value !== 'string') return value;
  return value.trim() === '' ? value : Number(value);
};
