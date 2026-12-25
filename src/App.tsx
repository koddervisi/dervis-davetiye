import { useEffect, useMemo, useState } from 'react';
import { Check, FileText, HeartHandshake, ImageDown, MapPin, ShieldCheck } from 'lucide-react';
import QRCode from 'qrcode';
import { detectInitialLang, I18N, type Lang } from './i18n';
import { exportInvitePdf, exportInvitePng } from './utils/inviteExport';
import {
  buildMapUrl,
  INVITE_THEMES,
  type InviteData,
  type InviteThemeId,
} from './utils/inviteTemplates';

function triggerDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

export default function App() {
  const [lang, setLang] = useState<Lang>(() => detectInitialLang());
  const [themeId, setThemeId] = useState<InviteThemeId>('wedding_gold');
  const [data, setData] = useState<InviteData>(INVITE_THEMES.wedding_gold.defaultData);
  const [qrUrl, setQrUrl] = useState('');
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const t = I18N[lang];
  const theme = INVITE_THEMES[themeId];
  const mapUrl = useMemo(
    () => buildMapUrl(data.mapQuery || `${data.venueName} ${data.venueAddress}`),
    [data.mapQuery, data.venueName, data.venueAddress],
  );

  useEffect(() => {
    let alive = true;
    QRCode.toDataURL(mapUrl, {
      width: 240,
      margin: 1,
      color: { dark: theme.qrFg, light: theme.qrBg },
    })
      .then((u) => {
        if (alive) setQrUrl(u);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [mapUrl, theme.qrFg, theme.qrBg]);

  const handleLang = (next: Lang) => {
    setLang(next);
    try { localStorage.setItem('dervis-davetiye-lang', next); } catch {}
    const u = new URL(window.location.href);
    u.searchParams.set('lang', next);
    window.history.replaceState({}, '', u.toString());
  };

  const selectTheme = (id: InviteThemeId) => {
    setThemeId(id);
    setData(INVITE_THEMES[id].defaultData);
  };

  const patch = (key: keyof InviteData, val: string) => {
    setData((prev) => ({ ...prev, [key]: val }));
  };

  const handlePng = async () => {
    setBusy(true);
    try {
      const blob = await exportInvitePng(data, theme, t.qrCaption);
      triggerDownload(blob, `dervis-davetiye-${themeId}.png`);
      setToast(t.savedToast);
      setTimeout(() => setToast(null), 2400);
    } finally {
      setBusy(false);
    }
  };

  const handlePdf = async () => {
    setBusy(true);
    try {
      const bytes = await exportInvitePdf(data, theme, t.qrCaption);
      const ab = bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer;
      triggerDownload(new Blob([ab], { type: 'application/pdf' }), `dervis-davetiye-${themeId}.pdf`);
      setToast(t.savedToast);
      setTimeout(() => setToast(null), 2400);
    } finally {
      setBusy(false);
    }
  };

  const themeIds: InviteThemeId[] = ['wedding_gold', 'engagement_rose', 'birthday_sky', 'mevlut_emerald', 'opening_navy'];

  return (
    <div className="studio-grid-bg flex h-screen flex-col overflow-hidden">
      <header className="flex shrink-0 items-center justify-between border-b border-white/10 bg-[#09090b]/85 px-4 py-2 backdrop-blur-md">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl border border-rose-400/40 bg-rose-500/15 text-rose-300">
            <HeartHandshake className="h-4 w-4" />
          </div>
          <div>
            <div className="text-sm font-extrabold tracking-tight text-zinc-100">{t.brand}</div>
            <div className="font-mono text-[10px] text-zinc-400">{t.tagline}</div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {toast && (
            <span data-testid="toast-saved" className="flex items-center gap-1 rounded-full border border-emerald-400/40 bg-emerald-500/15 px-2.5 py-0.5 font-mono text-[10px] font-bold text-emerald-300">
              <Check className="h-3 w-3" /> {toast}
            </span>
          )}
          <span className="flex items-center gap-1.5 rounded-full border border-emerald-500/35 bg-emerald-500/10 px-2.5 py-1 font-mono text-[10px] font-bold text-emerald-300">
            <ShieldCheck className="h-3.5 w-3.5" /> {t.privacy}
          </span>
          <div className="flex rounded-lg border border-white/10 bg-[#111216] p-0.5 font-mono text-[10px]">
            {(['tr', 'en'] as const).map((l) => (
              <button key={l} type="button" onClick={() => handleLang(l)} className={`rounded-md px-2 py-0.5 font-bold uppercase ${lang === l ? 'bg-rose-500 text-white' : 'text-zinc-400'}`}>
                {l}
              </button>
            ))}
          </div>
        </div>
      </header>

      <main className="mx-auto grid min-h-0 w-full max-w-[980px] flex-1 grid-cols-[430px_1fr] gap-3 p-3">
        {/* Left Controls */}
        <aside className="flex flex-col justify-between rounded-2xl border border-white/10 bg-[#111216] p-3">
          <div className="space-y-2.5">
            <div>
              <div className="mb-1.5 font-mono text-[10px] font-bold tracking-wider text-zinc-400">{t.templatesTitle}</div>
              <div className="grid grid-cols-3 gap-1.5">
                {themeIds.map((id) => {
                  const th = INVITE_THEMES[id];
                  const active = themeId === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      data-testid={`tpl-${id}`}
                      onClick={() => selectTheme(id)}
                      className={`flex items-center gap-1.5 rounded-lg border px-2 py-1.5 text-[11px] font-bold transition ${
                        active ? 'border-amber-400 bg-amber-500/18 text-amber-200' : 'border-white/10 bg-[#09090b] text-zinc-300 hover:border-white/25'
                      }`}
                    >
                      <span className="h-3 w-3 shrink-0 rounded-full border border-white/30" style={{ backgroundColor: th.frameColor }} />
                      <span className="truncate">{t.themes[id]}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-1.5 border-t border-white/10 pt-2">
              <div className="font-mono text-[10px] font-bold tracking-wider text-zinc-400">{t.detailsTitle}</div>
              {(
                [
                  ['eyebrow', 'Üst Başlık'],
                  ['headline', 'İsimler / Başlık'],
                  ['subline', 'Davet Mesajı'],
                  ['dateText', 'Tarih'],
                  ['timeText', 'Saat'],
                  ['venueName', 'Mekan Adı'],
                  ['venueAddress', 'Açık Adres'],
                  ['mapQuery', 'Harita / QR Konum'],
                  ['rsvpNote', 'Alt Not'],
                ] as [keyof InviteData, string][]
              ).map(([k, lbl]) => (
                <label key={k} className="grid grid-cols-[118px_1fr] items-center gap-2">
                  <span className="truncate text-[11px] font-semibold text-zinc-400">{lbl}</span>
                  <input
                    type="text"
                    data-testid={`input-${k}`}
                    value={data[k]}
                    onChange={(e) => patch(k, e.target.value)}
                    className="w-full rounded-lg border border-white/10 bg-[#09090b] px-2.5 py-1 text-xs font-medium text-zinc-100 outline-none focus:border-amber-400"
                  />
                </label>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 border-t border-white/10 pt-2.5">
            <button
              type="button"
              data-testid="btn-export-png"
              disabled={busy}
              onClick={handlePng}
              className="flex items-center justify-center gap-1.5 rounded-xl bg-amber-400 py-2.5 text-xs font-extrabold text-zinc-950 shadow-lg shadow-amber-500/20 hover:bg-amber-300"
            >
              <ImageDown className="h-4 w-4" /> {t.btnPng}
            </button>
            <button
              type="button"
              data-testid="btn-export-pdf"
              disabled={busy}
              onClick={handlePdf}
              className="flex items-center justify-center gap-1.5 rounded-xl bg-rose-500 py-2.5 text-xs font-extrabold text-white shadow-lg shadow-rose-500/20 hover:bg-rose-400"
            >
              <FileText className="h-4 w-4" /> {t.btnPdf}
            </button>
          </div>
        </aside>

        {/* Right Live Invitation Preview */}
        <section className="flex items-center justify-center rounded-2xl border border-white/10 bg-[#111216] p-3">
          <div
            data-testid="invite-preview"
            style={{
              background: `linear-gradient(155deg, ${theme.bgStart}, ${theme.bgEnd})`,
              borderColor: theme.frameColor,
            }}
            className="relative flex aspect-[2/3] h-full max-h-[675px] flex-col items-center justify-between overflow-hidden rounded-2xl border-2 px-6 py-7 text-center shadow-[0_24px_60px_rgba(0,0,0,0.75)]"
          >
            {/* Inner ornamental frame */}
            <div
              style={{ borderColor: `${theme.frameColor}55` }}
              className="pointer-events-none absolute inset-3 rounded-xl border"
            />

            <div className="relative z-10 w-full">
              <div style={{ color: theme.accent }} className="font-mono text-[10px] font-bold tracking-[0.18em] uppercase">
                {data.eyebrow}
              </div>
              <div style={{ backgroundColor: theme.frameColor }} className="mx-auto my-2.5 h-0.5 w-16" />
              <h1 style={{ color: theme.textPrimary }} className="text-3xl font-extrabold tracking-tight">
                {data.headline}
              </h1>
              <p style={{ color: theme.textMuted }} className="mx-auto mt-2.5 max-w-[320px] text-xs leading-relaxed">
                {data.subline}
              </p>
            </div>

            {/* Date/Time Highlight */}
            <div
              style={{
                backgroundColor: `${theme.accent}18`,
                borderColor: `${theme.frameColor}77`,
              }}
              className="relative z-10 w-full rounded-xl border px-4 py-3"
            >
              <div style={{ color: theme.accent }} className="text-base font-extrabold">
                {data.dateText}
              </div>
              <div style={{ color: theme.textPrimary }} className="mt-0.5 font-mono text-xs font-bold">
                {data.timeText}
              </div>
            </div>

            {/* Venue + QR Directions */}
            <div className="relative z-10 flex flex-col items-center">
              <div style={{ color: theme.textPrimary }} className="flex items-center gap-1 text-sm font-extrabold">
                <MapPin className="h-3.5 w-3.5" style={{ color: theme.accent }} />
                {data.venueName}
              </div>
              <div style={{ color: theme.textMuted }} className="mt-0.5 text-[11px]">
                {data.venueAddress}
              </div>

              <div
                style={{ backgroundColor: theme.qrBg }}
                className="mt-3 flex flex-col items-center rounded-xl p-2 shadow-lg"
              >
                {qrUrl && <img src={qrUrl} alt="Location QR" data-testid="qr-map" className="h-28 w-28" />}
                <span style={{ color: theme.qrFg }} className="mt-1 font-mono text-[8px] font-extrabold">
                  {t.qrCaption}
                </span>
              </div>
            </div>

            <div style={{ color: theme.textMuted }} className="relative z-10 text-[10px]">
              {data.rsvpNote}
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
