import { isDateString } from 'class-validator';
import type { HasilTrade, Posisi } from '../trades/entities/trade.entity';

export interface TradeDraft {
  tanggal: string | null;
  pair: string | null;
  posisi: Posisi | null;
  lotSize: number | null;
  hasil: HasilTrade | null;
  profitLoss: number | null;
}

function parseDraft(content: unknown): Record<string, unknown> {
  if (typeof content !== 'string') return {};
  try {
    const data: unknown = JSON.parse(content);
    return data && typeof data === 'object' && !Array.isArray(data)
      ? (data as Record<string, unknown>)
      : {};
  } catch {
    return {};
  }
}

function readDecimal(value: unknown, minimum: number): number | null {
  const maximum = 999999999999.99;
  return typeof value === 'number' &&
    value >= minimum &&
    value <= maximum &&
    /^-?\d+(?:\.\d{1,2})?$/.test(String(value))
    ? value
    : null;
}

export function normalizeTradeDraft(content: unknown): TradeDraft {
  const data = parseDraft(content);
  const tanggal =
    typeof data.tanggal === 'string' &&
    /^(?!0000)\d{4}-\d{2}-\d{2}$/.test(data.tanggal) &&
    isDateString(data.tanggal, { strict: true })
      ? data.tanggal
      : null;
  const pair =
    typeof data.pair === 'string' ? data.pair.trim().toUpperCase() : '';
  const posisi =
    data.posisi === 'Buy' || data.posisi === 'Sell' ? data.posisi : null;
  const lotSize = readDecimal(data.lotSize, 0.01);
  const profitLoss = readDecimal(data.profitLoss, -999999999999.99);
  let hasil: HasilTrade | null =
    data.hasil === 'Win' || data.hasil === 'Loss' || data.hasil === 'Break Even'
      ? data.hasil
      : null;

  if (hasil !== null && profitLoss !== null) {
    const hasilSesuai =
      profitLoss > 0 ? 'Win' : profitLoss < 0 ? 'Loss' : 'Break Even';
    if (hasil !== hasilSesuai) hasil = null;
  }

  return {
    tanggal,
    pair: /^[A-Z0-9]{3,20}$/.test(pair) ? pair : null,
    posisi,
    lotSize,
    hasil,
    profitLoss,
  };
}
