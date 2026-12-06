import { describe, expect, test } from 'vitest';
import { hitungPerformaTrading, siapkanTrade } from './trades.js';

const formValid = {
  tanggal: '2026-12-05',
  pair: ' xauusd ',
  posisi: 'Buy',
  lotSize: '0.25',
  hasil: 'Win',
  profitLoss: '150.5',
  catatan: 'Entry sesuai rencana',
  sesuaiRencana: true,
};

describe('siapkanTrade', () => {
  test('menyiapkan pair, lot size, dan profit/loss dari form yang valid', () => {
    const form = { ...formValid };

    const result = siapkanTrade(form);

    expect(result).toEqual({
      payload: { ...formValid, pair: 'XAUUSD', lotSize: 0.25, profitLoss: 150.5 },
    });
    expect(form).toEqual(formValid);
  });

  test('menolak pair dengan karakter selain huruf atau angka', () => {
    const form = { ...formValid, pair: 'XAU/USD' };

    const result = siapkanTrade(form);

    expect(result).toEqual({ error: 'Pair harus terdiri dari 3-20 huruf atau angka.' });
  });

  test('menolak lot size di bawah batas minimum', () => {
    const form = { ...formValid, lotSize: '0.009' };

    const result = siapkanTrade(form);

    expect(result).toEqual({ error: 'Lot size dan profit/loss harus berupa angka yang valid.' });
  });

  test('menerima Break Even dengan P/L nol dan lot size minimum', () => {
    const form = { ...formValid, hasil: 'Break Even', profitLoss: '0', lotSize: '0.01' };

    const result = siapkanTrade(form);

    expect(result.payload).toMatchObject({ hasil: 'Break Even', profitLoss: 0, lotSize: 0.01 });
  });

  test('menolak Break Even saat input profit/loss kosong', () => {
    const form = { ...formValid, hasil: 'Break Even', profitLoss: '' };

    const result = siapkanTrade(form);

    expect(result).toEqual({ error: 'Lot size dan profit/loss harus berupa angka yang valid.' });
  });

  test('menolak Loss dengan profit positif', () => {
    const form = { ...formValid, hasil: 'Loss' };

    const result = siapkanTrade(form);

    expect(result).toEqual({
      error: 'Win harus memiliki profit positif, Loss negatif, dan Break Even bernilai 0.',
    });
  });
});

describe('hitungPerformaTrading', () => {
  test('menghitung win rate dari semua trade termasuk Break Even', () => {
    const trades = [
      { hasil: 'Win', profitLoss: 150 },
      { hasil: 'Loss', profitLoss: -50 },
      { hasil: 'Break Even', profitLoss: 0 },
      { hasil: 'Win', profitLoss: 25 },
    ];

    const result = hitungPerformaTrading(trades);

    expect(result).toEqual({
      totalTrade: 4, totalWin: 2, totalLoss: 1, winRate: 50, totalProfitLoss: 125,
    });
  });

  test('menghasilkan nol untuk daftar kosong', () => {
    const trades = [];

    const result = hitungPerformaTrading(trades);

    expect(result).toEqual({
      totalTrade: 0, totalWin: 0, totalLoss: 0, winRate: 0, totalProfitLoss: 0,
    });
  });

  test('mempertahankan total P/L negatif ketika semua trade rugi', () => {
    const trades = [
      { hasil: 'Loss', profitLoss: -50 },
      { hasil: 'Loss', profitLoss: -25 },
    ];

    const result = hitungPerformaTrading(trades);

    expect(result).toEqual({
      totalTrade: 2, totalWin: 0, totalLoss: 2, winRate: 0, totalProfitLoss: -75,
    });
  });
});
