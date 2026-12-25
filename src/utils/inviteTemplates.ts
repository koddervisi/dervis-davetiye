export type InviteThemeId = 'wedding_gold' | 'engagement_rose' | 'birthday_sky' | 'mevlut_emerald' | 'opening_navy';

export interface InviteData {
  eyebrow: string;
  headline: string;
  subline: string;
  dateText: string;
  timeText: string;
  venueName: string;
  venueAddress: string;
  mapQuery: string;
  rsvpNote: string;
}

export interface InviteTheme {
  id: InviteThemeId;
  bgStart: string;
  bgEnd: string;
  frameColor: string;
  accent: string;
  textPrimary: string;
  textMuted: string;
  qrBg: string;
  qrFg: string;
  defaultData: InviteData;
}

export const INVITE_THEMES: Record<InviteThemeId, InviteTheme> = {
  wedding_gold: {
    id: 'wedding_gold',
    bgStart: '#1c1510',
    bgEnd: '#0d0a08',
    frameColor: '#d9a441',
    accent: '#f5c451',
    textPrimary: '#fefce8',
    textMuted: '#d6cbb8',
    qrBg: '#fffbeb',
    qrFg: '#1c1510',
    defaultData: {
      eyebrow: 'DÜĞÜN TÖRENİMİZE DAVETLİSİNİZ',
      headline: 'Elif & Kerem',
      subline: 'Bu mutlu günümüzde sevincimizi siz değerli dostlarımızla paylaşmaktan onur duyarız.',
      dateText: '18 Temmuz 2026 · Cumartesi',
      timeText: 'Saat 19:30',
      venueName: 'Boğaziçi Kır Bahçesi',
      venueAddress: 'Beykoz Sahil Yolu No:42, İstanbul',
      mapQuery: 'Beykoz Sahil Yolu, İstanbul',
      rsvpNote: 'Çocuklarınızla birlikte katılımınız bizi çok mutlu edecektir.',
    },
  },
  engagement_rose: {
    id: 'engagement_rose',
    bgStart: '#2a1019',
    bgEnd: '#14080d',
    frameColor: '#fb7185',
    accent: '#fda4af',
    textPrimary: '#fff1f2',
    textMuted: '#fecdd3',
    qrBg: '#ffffff',
    qrFg: '#2a1019',
    defaultData: {
      eyebrow: 'NİŞAN TÖRENİMİZ',
      headline: 'Zeynep & Mert',
      subline: 'Evliliğe ilk adımımızı atarken yanımızda olmanızdan büyük mutluluk duyarız.',
      dateText: '12 Eylül 2026 · Cumartesi',
      timeText: 'Saat 18:00',
      venueName: 'Moda Deniz Kulübü Teras',
      venueAddress: 'Kadıköy, İstanbul',
      mapQuery: 'Moda Deniz Kulübü, Kadıköy',
      rsvpNote: 'Katılım bilginizi WhatsApp üzerinden iletebilirsiniz.',
    },
  },
  birthday_sky: {
    id: 'birthday_sky',
    bgStart: '#0c1b33',
    bgEnd: '#080e1c',
    frameColor: '#38bdf8',
    accent: '#fbbf24',
    textPrimary: '#f0f9ff',
    textMuted: '#bae6fd',
    qrBg: '#ffffff',
    qrFg: '#0c1b33',
    defaultData: {
      eyebrow: 'DOĞUM GÜNÜ PARTİSİ · 5 YAŞ!',
      headline: 'Can 5 Yaşında!',
      subline: 'Pasta, oyunlar ve bol kahkaha dolu doğum günümde seni de aramızda görmek istiyorum!',
      dateText: '24 Ekim 2026 · Pazar',
      timeText: 'Saat 14:00',
      venueName: 'Neşeli Çocuk Bahçesi',
      venueAddress: 'Bağdat Caddesi No:118, İstanbul',
      mapQuery: 'Bağdat Caddesi, Kadıköy, İstanbul',
      rsvpNote: 'Sürpriz pasta kesimi 15:30\'da başlayacaktır.',
    },
  },
  mevlut_emerald: {
    id: 'mevlut_emerald',
    bgStart: '#072219',
    bgEnd: '#06120e',
    frameColor: '#34d399',
    accent: '#fbbf24',
    textPrimary: '#ecfdf5',
    textMuted: '#a7f3d0',
    qrBg: '#ffffff',
    qrFg: '#072219',
    defaultData: {
      eyebrow: 'MEVLÜT & İKRAM DAVETİ',
      headline: 'Yılmaz Ailesi',
      subline: 'Dualarımızı paylaşmak ve gönül soframızda buluşmak üzere tüm yakınlarımızı bekleriz.',
      dateText: '8 Kasım 2026 · Pazar',
      timeText: 'Öğle Namazı Sonrası · 13:30',
      venueName: 'Yeşilköy Kültür Evi',
      venueAddress: 'Bakırköy, İstanbul',
      mapQuery: 'Yeşilköy, Bakırköy, İstanbul',
      rsvpNote: 'Teşrifleriniz bizleri onurlandıracaktır.',
    },
  },
  opening_navy: {
    id: 'opening_navy',
    bgStart: '#111827',
    bgEnd: '#09090b',
    frameColor: '#f59e0b',
    accent: '#60a5fa',
    textPrimary: '#f9fafb',
    textMuted: '#cbd5e1',
    qrBg: '#ffffff',
    qrFg: '#111827',
    defaultData: {
      eyebrow: 'AÇILIŞ TÖRENİNE DAVETLİSİNİZ',
      headline: 'Anadolu Fırın & Kafe',
      subline: 'Yeni şubemizin açılışında sıcak çay ve taze ikramlarla bir arada olalım.',
      dateText: '15 Kasım 2026 · Pazar',
      timeText: 'Saat 15:00',
      venueName: 'Anadolu Fırın Merkez Şube',
      venueAddress: 'Üsküdar Meydanı No:14, İstanbul',
      mapQuery: 'Üsküdar Meydanı, İstanbul',
      rsvpNote: 'Tüm komşularımız ve dostlarımız davetlidir.',
    },
  },
};

export function buildMapUrl(mapQuery: string): string {
  const q = mapQuery.trim();
  if (!q) return 'https://maps.google.com';
  if (/^https?:\/\//i.test(q)) return q;
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`;
}
