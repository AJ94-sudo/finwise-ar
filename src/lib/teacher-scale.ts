/**
 * teacher-scale.ts — محرك رواتب المعلمين السعوديين (v4 - Precision Engine)
 *
 * معادلة الاستقطاع الدقيقة (معلم عقود):
 *   الاستقطاع = round(الراتب الأساسي × 9.75%, 2)   ← بالهللة
 *   الصافي     = الراتب الأساسي − الاستقطاع
 *   الإجمالي   = الصافي + بدل النقل (700 ر.س)
 *
 * تحقق: معلم ممارس م1 د6 = 10,070 → استقطاع 981.83 → صافي+700 = 9,788.17 ✓
 *
 * ترميز DB: teacherStep = level × 100 + degree  (مثال: م2 د3 = 203)
 */

// ─── سلم الرواتب الرسمي (وزارة التعليم 2025/2026) ────────────────────────────
export const SALARY_SCALE = {
  'مساعد معلم / معلم': [
    { level: 1, raise: 300, degrees: [5200, 5500, 5800, 6100, 6400, 6700] },
    { level: 2, raise: 320, degrees: [7000, 7320, 7640, 7960, 8280, 8600] },
    { level: 3, raise: 340, degrees: [8920, 9260, 9600, 9940, 10280, 10620] },
    { level: 4, raise: 360, degrees: [10960, 11320, 11680, 12040, 12400, 12760] },
    { level: 5, raise: 380, degrees: [13120, 13500, 13880, 14260, 14640, 15020] },
    { level: 6, raise: 400, degrees: [15400, 15800, 16200, 16600, 17000, 17400] },
  ],
  'معلم ممارس': [
    { level: 1, raise: 500, degrees: [7570, 8070, 8570, 9070, 9570, 10070] },
    { level: 2, raise: 520, degrees: [10570, 11090, 11610, 12130, 12650, 13170] },
    { level: 3, raise: 540, degrees: [13690, 14230, 14770, 15310, 15850, 16390] },
    { level: 4, raise: 540, degrees: [16930, 17470, 18010, 18550, 19090, 19630] },
    { level: 5, raise: 540, degrees: [20170, 20710, 21250] },
  ],
  'معلم متقدم': [
    { level: 1, raise: 540, degrees: [9950, 10490, 11030, 11570, 12110, 12650] },
    { level: 2, raise: 560, degrees: [13190, 13750, 14310, 14870, 15430, 15990] },
    { level: 3, raise: 580, degrees: [16550, 17130, 17710, 18290, 18870, 19450] },
    { level: 4, raise: 580, degrees: [20030, 20610, 21190, 21770] },
  ],
  'معلم خبير': [
    { level: 1, raise: 600, degrees: [12650, 13250, 13850, 14450, 15050, 15650] },
    { level: 2, raise: 620, degrees: [16250, 16870, 17490, 18110, 18730, 19350] },
    { level: 3, raise: 640, degrees: [19970, 20610, 21250, 21890, 22530, 23170] },
  ],
} as const;

export type RankName = keyof typeof SALARY_SCALE;

// ─── ثوابت الاستقطاع (معلم عقود — نظام التأمينات) ────────────────────────────
export const DEDUCTION_RATE   = 0.0975;   // 9% تأمينات + 0.75% ساند
export const TRANSPORT_ALLOW  = 700;       // بدل نقل شهري — يُضاف بعد الاستقطاع

// ─── ربط معرّفات DB بأسماء الرتب ─────────────────────────────────────────────
export const RANK_FROM_DB: Record<string, RankName> = {
  assistant:    'مساعد معلم / معلم',
  practitioner: 'معلم ممارس',
  advanced:     'معلم متقدم',
  expert:       'معلم خبير',
};
export const RANK_TO_DB: Record<RankName, string> = {
  'مساعد معلم / معلم': 'assistant',
  'معلم ممارس':        'practitioner',
  'معلم متقدم':        'advanced',
  'معلم خبير':         'expert',
};

// قائمة مرتبة للعرض في UI
export const RANK_LIST: Array<{ id: string; name: RankName }> = [
  { id: 'assistant',    name: 'مساعد معلم / معلم' },
  { id: 'practitioner', name: 'معلم ممارس' },
  { id: 'advanced',     name: 'معلم متقدم' },
  { id: 'expert',       name: 'معلم خبير' },
];

// ─── دوال الاسترجاع ───────────────────────────────────────────────────────────

/** عدد المستويات لرتبة معينة */
export function getLevelCount(rankName: RankName): number {
  return SALARY_SCALE[rankName].length;
}

/** عدد الدرجات الفعلي لمستوى معين (قد يكون أقل من 6) */
export function getMaxDegree(rankName: RankName, level: number): number {
  const lvl = SALARY_SCALE[rankName].find(l => l.level === level);
  return lvl?.degrees.length ?? 6;
}

/** الراتب الأساسي من السلم */
export function getSalary(rankName: RankName, level: number, degree: number): number {
  const lvl = SALARY_SCALE[rankName].find(l => l.level === level);
  return lvl?.degrees[degree - 1] ?? 0;
}

/** مدى الراتب لرتبة (أدنى / أعلى) */
export function getRankRange(rankName: RankName): { min: number; max: number } {
  const levels = SALARY_SCALE[rankName];
  const min = levels[0].degrees[0];
  const max = levels[levels.length - 1].degrees[levels[levels.length - 1].degrees.length - 1];
  return { min, max };
}

// ─── الحسابات الدقيقة (بالهللة) ─────────────────────────────────────────────

/**
 * calcPrecise — حساب الاستقطاع والصافي بدقة 2 خانة عشرية (هللة)
 * معلم ممارس م1 د6: 10070 × 9.75% = 981.825 → 981.83 ✓
 */
export function calcPrecise(baseSalary: number): {
  base:      number;  // الراتب الأساسي
  deduction: number;  // الاستقطاع (9.75%)
  netBase:   number;  // الصافي قبل البدلات
  transport: number;  // بدل النقل
  netTotal:  number;  // الإجمالي الصافي
  rate:      number;  // نسبة الاستقطاع
} {
  const deduction = Math.round(baseSalary * DEDUCTION_RATE * 100) / 100;
  const netBase   = Math.round((baseSalary - deduction) * 100) / 100;
  const netTotal  = Math.round((netBase + TRANSPORT_ALLOW) * 100) / 100;
  return { base: baseSalary, deduction, netBase, transport: TRANSPORT_ALLOW, netTotal, rate: DEDUCTION_RATE };
}

// ─── الترقية والتقدم ──────────────────────────────────────────────────────────

/** الموضع التالي في السلم (يناير = علاوة سنوية) */
export function getNextPosition(
  rankName: RankName,
  level: number,
  degree: number
): { level: number; degree: number; isMaxed: boolean } {
  const maxDeg = getMaxDegree(rankName, level);
  const maxLvl = getLevelCount(rankName);
  if (degree < maxDeg) return { level, degree: degree + 1, isMaxed: false };
  if (level < maxLvl)  return { level: level + 1, degree: 1, isMaxed: false };
  return { level, degree, isMaxed: true };
}

/** علاوة يناير القادمة */
export function getAnnualRaise(rankName: RankName, level: number, degree: number): {
  currentSalary: number;
  nextSalary:    number;
  raiseAmount:   number;
  nextLevel:     number;
  nextDegree:    number;
  isMaxed:       boolean;
  raiseYear:     number;
  monthsToRaise: number;
} {
  const currentSalary = getSalary(rankName, level, degree);
  const next = getNextPosition(rankName, level, degree);
  const nextSalary = getSalary(rankName, next.level, next.degree);

  const now = new Date();
  const raiseYear = now.getMonth() === 0 ? now.getFullYear() : now.getFullYear() + 1;
  const nextJan = new Date(raiseYear, 0, 1);
  const monthsToRaise = Math.max(1, Math.ceil(
    (nextJan.getTime() - now.getTime()) / (1000 * 60 * 60 * 24 * 30.44)
  ));

  return {
    currentSalary,
    nextSalary,
    raiseAmount: nextSalary - currentSalary,
    nextLevel: next.level,
    nextDegree: next.degree,
    isMaxed: next.isMaxed,
    raiseYear,
    monthsToRaise,
  };
}

// ─── محاكاة 5 سنوات ──────────────────────────────────────────────────────────

export interface YearProjection {
  year:       number;
  level:      number;
  degree:     number;
  baseSalary: number;
  deduction:  number;
  netBase:    number;
  netTotal:   number;
  raise:      number;  // الزيادة عن السنة السابقة
}

/**
 * simulate5Years — يقرأ السلم ويُسقط الراتب 5 سنوات قادمة
 * كل يناير: ترقية تلقائية للدرجة/المستوى التالي
 */
export function simulate5Years(rankName: RankName, level: number, degree: number): YearProjection[] {
  const now = new Date();
  const results: YearProjection[] = [];
  let lvl = level;
  let deg = degree;
  let prevBase = 0;

  for (let i = 0; i < 5; i++) {
    if (i > 0) {
      const next = getNextPosition(rankName, lvl, deg);
      lvl = next.level;
      deg = next.degree;
    }
    const base = getSalary(rankName, lvl, deg);
    const calc = calcPrecise(base);
    results.push({
      year:       now.getFullYear() + i,
      level:      lvl,
      degree:     deg,
      baseSalary: base,
      deduction:  calc.deduction,
      netBase:    calc.netBase,
      netTotal:   calc.netTotal,
      raise:      i === 0 ? 0 : base - prevBase,
    });
    prevBase = base;
  }
  return results;
}

// ─── ترميز/فك ترميز موضع DB ───────────────────────────────────────────────────

/** تشفير (مستوى، درجة) → رقم صحيح للتخزين في DB */
export function packPos(level: number, degree: number): number {
  return level * 100 + degree;
}

/** فك تشفير رقم DB → (مستوى، درجة) */
export function unpackPos(code: number): { level: number; degree: number } {
  return { level: Math.floor(code / 100), degree: code % 100 };
}
