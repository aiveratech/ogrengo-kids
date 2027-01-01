export type BillingInterval = 'annual' | 'monthly';
export type PlanTierId = 'free' | 'plus' | 'pro';

export interface PlanDefinition {
  id: PlanTierId;
  nameTr: string;
  nameEn: string;
  subtitleTr: string;
  subtitleEn: string;
  badgeTr?: string;
  badgeEn?: string;
  monthlyTry: number;
  annualTry: number;
  foundingAnnualTry?: number;
  childProfiles: number;
  dailyAiLimit: number;
  dailyTtsLimit: number;
  trialDays?: number;
  featuresTr: string[];
  featuresEn: string[];
  highlight?: boolean;
}

export const FOUNDING_OFFER_LIMIT = 500;

export const TURKEY_LAUNCH_PLANS: PlanDefinition[] = [
  {
    id: 'free',
    nameTr: 'Keşif',
    nameEn: 'Explorer',
    subtitleTr: 'Ücretsiz başlangıç paketi',
    subtitleEn: 'Free starter plan',
    monthlyTry: 0,
    annualTry: 0,
    childProfiles: 1,
    dailyAiLimit: 10,
    dailyTtsLimit: 15,
    featuresTr: [
      'İlk 3 Pre-A1 ünite (12 mikro ders)',
      '2 sesli mini hikâye ve 2 melodili şarkı',
      '2 arcade mini oyun',
      '1 çocuk profili',
      'Günde 10 AI sohbet · 15 TTS ses',
    ],
    featuresEn: [
      'First 3 Pre-A1 units (12 micro-lessons)',
      '2 illustrated mini stories & 2 kids songs',
      '2 arcade mini-games',
      '1 child profile',
      '10 AI turns · 15 TTS audio / day',
    ],
  },
  {
    id: 'plus',
    nameTr: 'Plus',
    nameEn: 'Plus',
    subtitleTr: 'Tek çocuk için tam müfredat',
    subtitleEn: 'Full curriculum for 1 child',
    badgeTr: 'En Çok Satan',
    badgeEn: 'Best Seller',
    monthlyTry: 199,
    annualTry: 1490,
    foundingAnnualTry: 1190,
    childProfiles: 1,
    dailyAiLimit: 80,
    dailyTtsLimit: 120,
    trialDays: 7,
    highlight: true,
    featuresTr: [
      '25 Pre-A1 + 6 A1 Kids ünite (124 mikro ders)',
      '20 mini hikâye, 12 melodili şarkı, 7 arcade oyun',
      '18 Görevli Macera sesli diyalog senaryosu',
      'Akustik telaffuz analizi ve yazdırılabilir PDF paketler',
      'Günde 80 AI sohbet · 120 TTS ses · 7 gün ücretsiz deneme',
    ],
    featuresEn: [
      '25 Pre-A1 + 6 A1 Kids units (124 micro-lessons)',
      '20 stories, 12 songs & 7 arcade games',
      '18 Guided Adventure voice missions',
      'Acoustic pronunciation analysis & printable PDF packs',
      '80 AI turns · 120 TTS audio / day · 7-day free trial',
    ],
  },
  {
    id: 'pro',
    nameTr: 'Aile',
    nameEn: 'Family',
    subtitleTr: '4 çocuğa kadar ortak üyelik',
    subtitleEn: 'Up to 4 children on one plan',
    badgeTr: 'En İyi Değer',
    badgeEn: 'Best Value',
    monthlyTry: 299,
    annualTry: 2290,
    foundingAnnualTry: 1790,
    childProfiles: 4,
    dailyAiLimit: 200,
    dailyTtsLimit: 300,
    featuresTr: [
      'Plus paketindeki tüm içerik ve özellikler',
      '4 ayrı çocuk profili (bulut senkronlu)',
      'Kardeş başına bağımsız ilerleme, yıldız ve Ogo odası',
      'Haftalık Türkçe veli gelişim raporu ve evde oyun önerileri',
      'Günde 200 AI sohbet · 300 TTS ses',
    ],
    featuresEn: [
      'Everything included in Plus',
      '4 separate child profiles with cloud sync',
      'Independent progress, stars & Ogo rooms per sibling',
      'Weekly Turkish parent summary & home play tips',
      '200 AI turns · 300 TTS audio / day',
    ],
  },
];

export interface CompetitorBenchmark {
  nameTr: string;
  nameEn: string;
  typeTr: string;
  typeEn: string;
  monthlyRangeTr: string;
  noteTr: string;
  noteEn: string;
  isSelf?: boolean;
}

export const TURKEY_COMPETITOR_BENCHMARKS: CompetitorBenchmark[] = [
  {
    nameTr: 'ÖğrenGo Kids Plus',
    nameEn: 'ÖğrenGo Kids Plus',
    typeTr: 'MEB uyumlu müfredat + AI sesli öğretmen + hikâye/oyun',
    typeEn: 'Structured curriculum + AI voice tutor + stories/games',
    monthlyRangeTr: '124–199 TL / ay',
    noteTr: 'Yıllıkta 124 TL · Kurucu üye 99 TL/ay',
    noteEn: '124 TL/mo annual · Founding 99 TL/mo',
    isSelf: true,
  },
  {
    nameTr: 'ÖğrenGo Kids Aile (4 Çocuk)',
    nameEn: 'ÖğrenGo Kids Family (4 Kids)',
    typeTr: '4 ayrı bulut profili + haftalık veli raporu',
    typeEn: '4 synced profiles + weekly parent report',
    monthlyRangeTr: '191–299 TL / ay',
    noteTr: 'Çocuk başı ayda ~48–75 TL',
    noteEn: '~48–75 TL per child / month',
    isSelf: true,
  },
  {
    nameTr: 'Lingokids',
    nameEn: 'Lingokids',
    typeTr: 'Oyun tabanlı',
    typeEn: 'Game-based',
    monthlyRangeTr: '~250–330 TL / ay',
    noteTr: 'Yıllıkta ~590–1.500 TL bandında',
    noteEn: 'Annual range ~590–1,500 TL',
  },
  {
    nameTr: 'Buddy.ai',
    nameEn: 'Buddy.ai',
    typeTr: 'AI sesli öğretmen',
    typeEn: 'AI voice tutor',
    monthlyRangeTr: '~370–469 TL / ay',
    noteTr: 'Plus fiyatının yaklaşık 2 katı',
    noteEn: 'Roughly 2× Plus monthly price',
  },
  {
    nameTr: 'Canlı Birebir Kurslar',
    nameEn: 'Live 1:1 Classes',
    typeTr: 'Novakid, Flalingo Kids, Cambly Kids',
    typeEn: 'Novakid, Flalingo Kids, Cambly Kids',
    monthlyRangeTr: '~1.917–6.712 TL / ay',
    noteTr: 'Yüksek bütçe ve sabit ders saati gerektirir',
    noteEn: 'Higher budget & fixed schedule',
  },
];

export function formatTry(amount: number): string {
  return `${amount.toLocaleString('tr-TR')} TL`;
}

export function getEffectiveAnnualTry(plan: PlanDefinition, foundingActive: boolean): number {
  if (foundingActive && typeof plan.foundingAnnualTry === 'number') {
    return plan.foundingAnnualTry;
  }
  return plan.annualTry;
}

export function getMonthlyEquivalent(annualTry: number): number {
  return Math.round(annualTry / 12);
}

export function getAnnualDiscountPct(monthlyTry: number, annualTry: number): number {
  if (monthlyTry <= 0 || annualTry <= 0) return 0;
  return Math.round((1 - annualTry / (monthlyTry * 12)) * 100);
}
