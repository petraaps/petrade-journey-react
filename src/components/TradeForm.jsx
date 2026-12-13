import { useState } from 'react';
import { siapkanTrade } from '../lib/trades.js';

function buatForm(trade) {
  return {
    tanggal: trade?.tanggal ?? '',
    pair: trade?.pair ?? '',
    posisi: trade?.posisi ?? 'Buy',
    lotSize: trade?.lotSize ?? '',
    hasil: trade?.hasil ?? 'Win',
    profitLoss: trade?.profitLoss ?? '',
    catatan: trade?.catatan ?? '',
    sesuaiRencana: trade?.sesuaiRencana ?? false,
  };
}

function TradeForm({ trade, onSimpanTrade, onBuatDraf, onBatal, disabled, saving }) {
  const [form, setForm] = useState(() => buatForm(trade));
  const [error, setError] = useState('');
  const [draftText, setDraftText] = useState('');
  const [generating, setGenerating] = useState(false);
  const [draftFeedback, setDraftFeedback] = useState({ error: '', status: '' });
  const [hasAiDraft, setHasAiDraft] = useState(false);

  async function buatDraf(event) {
    event.preventDefault();
    if (disabled || generating) return;
    const text = draftText.trim();
    if (!text) {
      setDraftFeedback({ error: 'Catatan trade wajib diisi.', status: '' });
      return;
    }

    setGenerating(true);
    setDraftFeedback({ error: '', status: '' });
    try {
      const { tanggal, pair, posisi, lotSize, hasil, profitLoss } = await onBuatDraf(text);
      if ([tanggal, pair, posisi, lotSize, hasil, profitLoss].every((value) => value === null)) {
        setDraftFeedback({ error: 'Tidak ada detail trade yang dapat diisikan. Perjelas catatan atau isi form secara manual.', status: '' });
        return;
      }

      setForm((current) => ({
        ...current,
        tanggal: tanggal ?? '',
        pair: pair ?? '',
        posisi: posisi ?? '',
        lotSize: lotSize ?? '',
        hasil: hasil ?? '',
        profitLoss: profitLoss ?? '',
      }));
      setError('');
      setHasAiDraft(true);
      setDraftFeedback({ error: '', status: 'Draf AI siap diperiksa. Lengkapi kolom yang kosong, lalu tekan Simpan Trade.' });
    } catch (err) {
      setDraftFeedback({ error: err.message, status: '' });
    } finally {
      setGenerating(false);
    }
  }

  function handleChange(event) {
    const { name, value, type, checked } = event.target;
    setForm((current) => ({ ...current, [name]: type === 'checkbox' ? checked : value }));
    setError('');
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (disabled || generating) return;
    setError('');
    const { error: validationError, payload } = siapkanTrade(form);
    if (validationError) {
      setError(validationError);
      return;
    }
    try {
      await onSimpanTrade(payload);
      setForm(buatForm());
      setDraftText('');
      setDraftFeedback({ error: '', status: '' });
      setHasAiDraft(false);
    } catch (err) {
      // Pertahankan input agar pengguna dapat memperbaiki atau mencoba lagi.
      setError(err.message);
    }
  }

  return (
    <section className="trade-form-section" id="tambah-trade">
      <h2>{trade ? 'Ubah Trade' : 'Tambah Trade Baru'}</h2>
      {!trade && (
        <form className="trade-form ai-draft-form" onSubmit={buatDraf} aria-busy={generating}>
          <fieldset disabled={disabled || generating}>
            <label className="full-width">
              Catatan untuk draf AI
              <textarea rows={3} maxLength={1500}
                placeholder="Contoh: 2026-12-10, buy XAUUSD 0,1 lot, profit $25."
                value={draftText} onChange={(event) => setDraftText(event.target.value)} required />
            </label>
            <button type="submit" className="btn-secondary full-width">
              {generating ? 'Membuat draf…' : 'Isi Draf dengan AI'}
            </button>
            {draftFeedback.error && (
              <p className="feedback feedback-error full-width" role="alert">{draftFeedback.error}</p>
            )}
            {draftFeedback.status && (
              <p className="ai-draft-status full-width" role="status">{draftFeedback.status}</p>
            )}
          </fieldset>
        </form>
      )}
      <form className="trade-form" onSubmit={handleSubmit} aria-busy={saving}>
        <fieldset disabled={disabled || generating}>
          <label>
            Tanggal Trading
            <input type="date" name="tanggal" value={form.tanggal} onChange={handleChange} required />
          </label>
          <label>
            Pair Trading
            <input type="text" name="pair" placeholder="Contoh: XAUUSD" minLength={3}
              maxLength={20} value={form.pair} onChange={handleChange} required />
          </label>
          <label>
            Posisi
            <select name="posisi" value={form.posisi} onChange={handleChange} required>
              <option value="" disabled>Pilih posisi</option>
              <option value="Buy">Buy</option>
              <option value="Sell">Sell</option>
            </select>
          </label>
          <label>
            Lot Size
            <input type="number" name="lotSize" step="0.01" min="0.01"
              value={form.lotSize} onChange={handleChange} required />
          </label>
          <label>
            Hasil Trade
            <select name="hasil" value={form.hasil} onChange={handleChange} required>
              <option value="" disabled>Pilih hasil</option>
              <option value="Win">Win</option>
              <option value="Loss">Loss</option>
              <option value="Break Even">Break Even</option>
            </select>
          </label>
          <label>
            Profit / Loss ($)
            <input type="number" name="profitLoss" step="0.01" placeholder="Contoh: 150 atau -50"
              value={form.profitLoss} onChange={handleChange} required />
          </label>
          <label className="full-width">
            Catatan Trading
            <textarea name="catatan" rows={3} maxLength={2000}
              placeholder="Alasan entry dan evaluasi trade (opsional)"
              value={form.catatan} onChange={handleChange} />
          </label>
          <label className="checkbox-label full-width">
            <input type="checkbox" name="sesuaiRencana"
              checked={form.sesuaiRencana} onChange={handleChange} />
            Trade sesuai rencana
          </label>
          {error && <p className="feedback feedback-error full-width" role="alert">{error}</p>}
          <button type="submit" className="btn-tambah">
            {saving ? 'Menyimpan...' : trade ? 'Simpan Perubahan' : hasAiDraft ? 'Simpan Trade' : '+ Tambah Trade'}
          </button>
          {trade && <button type="button" className="btn-secondary full-width" onClick={onBatal}>Batal Ubah</button>}
        </fieldset>
      </form>
    </section>
  );
}

export default TradeForm;
