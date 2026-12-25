import QRCode from 'qrcode';
import { PDFDocument } from 'pdf-lib';
import { buildMapUrl, type InviteData, type InviteTheme } from './inviteTemplates';

function wrapLines(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let cur = '';
  for (const w of words) {
    const test = cur ? `${cur} ${w}` : w;
    if (ctx.measureText(test).width > maxWidth && cur) {
      lines.push(cur);
      cur = w;
    } else {
      cur = test;
    }
  }
  if (cur) lines.push(cur);
  return lines;
}

export async function renderInviteCanvas(
  data: InviteData,
  theme: InviteTheme,
  qrCaption: string,
): Promise<HTMLCanvasElement> {
  const W = 1080;
  const H = 1620; // Crisp 2:3 vertical WhatsApp & Print ratio
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, W, H);
  grad.addColorStop(0, theme.bgStart);
  grad.addColorStop(1, theme.bgEnd);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);

  // Radial soft glow
  const glow = ctx.createRadialGradient(W / 2, 420, 40, W / 2, 420, 560);
  glow.addColorStop(0, `${theme.accent}28`);
  glow.addColorStop(1, 'transparent');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, H);

  // Double ornamental border
  ctx.strokeStyle = theme.frameColor;
  ctx.lineWidth = 4;
  ctx.strokeRect(46, 46, W - 92, H - 92);
  ctx.strokeStyle = `${theme.frameColor}66`;
  ctx.lineWidth = 2;
  ctx.strokeRect(64, 64, W - 128, H - 128);

  // Corner diamonds
  for (const [cx, cy] of [[64, 64], [W - 64, 64], [64, H - 64], [W - 64, H - 64]]) {
    ctx.fillStyle = theme.accent;
    ctx.beginPath();
    ctx.arc(cx, cy, 8, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.textAlign = 'center';

  // Eyebrow
  ctx.fillStyle = theme.accent;
  ctx.font = '700 26px "JetBrains Mono", monospace';
  ctx.fillText(data.eyebrow.toUpperCase(), W / 2, 195);

  // Divider line
  ctx.fillStyle = theme.frameColor;
  ctx.fillRect(W / 2 - 90, 232, 180, 3);

  // Headline
  ctx.fillStyle = theme.textPrimary;
  ctx.font = '800 84px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(data.headline, W / 2, 365);

  // Subline wrapped
  ctx.fillStyle = theme.textMuted;
  ctx.font = '500 32px "Plus Jakarta Sans", sans-serif';
  const subLines = wrapLines(ctx, data.subline, W - 240);
  let y = 455;
  for (const line of subLines.slice(0, 3)) {
    ctx.fillText(line, W / 2, y);
    y += 46;
  }

  // Date & Time Box
  const boxY = 640;
  ctx.fillStyle = `${theme.accent}18`;
  ctx.strokeStyle = `${theme.frameColor}88`;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(140, boxY, W - 280, 175, 24);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = theme.accent;
  ctx.font = '800 42px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(data.dateText, W / 2, boxY + 72);
  ctx.fillStyle = theme.textPrimary;
  ctx.font = '700 34px "JetBrains Mono", monospace';
  ctx.fillText(data.timeText, W / 2, boxY + 132);

  // Venue
  ctx.fillStyle = theme.textPrimary;
  ctx.font = '800 42px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(data.venueName, W / 2, 915);
  ctx.fillStyle = theme.textMuted;
  ctx.font = '500 30px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(data.venueAddress, W / 2, 968);

  // QR Box for Google Maps directions
  const mapUrl = buildMapUrl(data.mapQuery || `${data.venueName} ${data.venueAddress}`);
  const qrCanvas = document.createElement('canvas');
  await QRCode.toCanvas(qrCanvas, mapUrl, {
    width: 310,
    margin: 2,
    color: { dark: theme.qrFg, light: theme.qrBg },
  });

  const qrBoxW = 360;
  const qrBoxH = 410;
  const qrX = (W - qrBoxW) / 2;
  const qrY = 1025;
  ctx.fillStyle = theme.qrBg;
  ctx.beginPath();
  ctx.roundRect(qrX, qrY, qrBoxW, qrBoxH, 28);
  ctx.fill();
  ctx.drawImage(qrCanvas, qrX + 25, qrY + 20, 310, 310);

  ctx.fillStyle = theme.qrFg;
  ctx.font = '800 22px "JetBrains Mono", monospace';
  ctx.fillText(qrCaption, W / 2, qrY + 372);

  // Footer note
  ctx.fillStyle = theme.textMuted;
  ctx.font = '500 26px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(data.rsvpNote, W / 2, 1515);

  return canvas;
}

export async function exportInvitePng(data: InviteData, theme: InviteTheme, qrCaption: string): Promise<Blob> {
  const c = await renderInviteCanvas(data, theme, qrCaption);
  return new Promise((res, rej) => c.toBlob((b) => (b ? res(b) : rej(new Error('PNG failed'))), 'image/png'));
}

export async function exportInvitePdf(data: InviteData, theme: InviteTheme, qrCaption: string): Promise<Uint8Array> {
  const pngBlob = await exportInvitePng(data, theme, qrCaption);
  const pngBytes = new Uint8Array(await pngBlob.arrayBuffer());
  const pdf = await PDFDocument.create();
  const page = pdf.addPage([595.28, 841.89]);
  const img = await pdf.embedPng(pngBytes);
  const margin = 36;
  const maxW = 595.28 - margin * 2;
  const maxH = 841.89 - margin * 2;
  const ratio = Math.min(maxW / 1080, maxH / 1620);
  const drawW = 1080 * ratio;
  const drawH = 1620 * ratio;
  page.drawImage(img, { x: (595.28 - drawW) / 2, y: (841.89 - drawH) / 2, width: drawW, height: drawH });
  return pdf.save();
}
