import type { InviteThemeId } from './utils/inviteTemplates';

export type Lang = 'tr' | 'en';

export function detectInitialLang(): Lang {
  const q = new URLSearchParams(window.location.search).get('lang');
  if (q === 'en' || q === 'tr') return q;
  try {
    const s = localStorage.getItem('dervis-davetiye-lang');
    if (s === 'en' || s === 'tr') return s;
  } catch {}
  return 'tr';
}

export const I18N: Record<
  Lang,
  {
    brand: string;
    tagline: string;
    privacy: string;
    templatesTitle: string;
    detailsTitle: string;
    qrCaption: string;
    btnPng: string;
    btnPdf: string;
    savedToast: string;
    themes: Record<InviteThemeId, string>;
  }
> = {
  tr: {
    brand: 'Derviş Davetiye',
    tagline: 'QR Konumlu Düğün, Nişan, Doğum Günü & Etkinlik Davetiyesi',
    privacy: '0 BYTE SUNUCU',
    templatesTitle: '5 HAZIR DAVETİYE ŞABLONU',
    detailsTitle: 'DAVETİYE BİLGİLERİ & MEKAN KONUMU',
    qrCaption: 'QR OKUT · YOL TARİFİ AL',
    btnPng: 'WhatsApp HD PNG İndir',
    btnPdf: 'Baskı A4 PDF İndir',
    savedToast: 'Davetiye indirildi · 0 byte sunucu',
    themes: {
      wedding_gold: 'Düğün Altın',
      engagement_rose: 'Nişan Gül',
      birthday_sky: 'Doğum Günü',
      mevlut_emerald: 'Mevlüt / Yemek',
      opening_navy: 'Açılış',
    },
  },
  en: {
    brand: 'Dervis Invite',
    tagline: 'QR Location Wedding, Birthday & Event Invitation Studio',
    privacy: '0 BYTE SERVER',
    templatesTitle: '5 READY TEMPLATES',
    detailsTitle: 'EVENT DETAILS & MAP LOCATION',
    qrCaption: 'SCAN QR · GET DIRECTIONS',
    btnPng: 'WhatsApp HD PNG',
    btnPdf: 'Print A4 PDF',
    savedToast: 'Invitation downloaded · 0 byte',
    themes: {
      wedding_gold: 'Gold Wedding',
      engagement_rose: 'Rose Engagement',
      birthday_sky: 'Birthday',
      mevlut_emerald: 'Family Dinner',
      opening_navy: 'Grand Opening',
    },
  },
};
