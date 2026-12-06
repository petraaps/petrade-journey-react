export function siapkanTrade(form) {
  const pair = form.pair.trim().toUpperCase();
  const lotSize = Number(form.lotSize);
  const profitLoss = String(form.profitLoss).trim() === '' ? NaN : Number(form.profitLoss);

  if (!/^[A-Z0-9]{3,20}$/.test(pair)) {
    return { error: 'Pair harus terdiri dari 3-20 huruf atau angka.' };
  }
  if (!Number.isFinite(lotSize) || lotSize < 0.01 || !Number.isFinite(profitLoss)) {
    return { error: 'Lot size dan profit/loss harus berupa angka yang valid.' };
  }

  const hasilValid =
    (form.hasil === 'Win' && profitLoss > 0) ||
    (form.hasil === 'Loss' && profitLoss < 0) ||
    (form.hasil === 'Break Even' && profitLoss === 0);
  if (!hasilValid) {
    return { error: 'Win harus memiliki profit positif, Loss negatif, dan Break Even bernilai 0.' };
  }

  return { payload: { ...form, pair, lotSize, profitLoss } };
}

export function hitungPerformaTrading(trades) {
  const totalTrade = trades.length;
  let totalWin = 0;
  let totalLoss = 0;
  let totalProfitLoss = 0;

  for (const trade of trades) {
    if (trade.hasil === 'Win') totalWin += 1;
    if (trade.hasil === 'Loss') totalLoss += 1;
    totalProfitLoss += trade.profitLoss;
  }

  const winRate = totalTrade > 0 ? (totalWin / totalTrade) * 100 : 0;
  return { totalTrade, totalWin, totalLoss, winRate, totalProfitLoss };
}
