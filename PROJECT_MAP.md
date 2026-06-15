# FinWise AR — PROJECT_MAP.md
> آخر تحديث: يونيو 2026 | النظام المالي الشخصي

## TECH_STACK
| التقنية | الإصدار | الدور |
|---------|---------|-------|
| Next.js | 16 (App Router) | الإطار الرئيسي + API Routes |
| TypeScript | 5.x | اللغة |
| Tailwind CSS | 4.x | التنسيق |
| shadcn/ui | latest (rtl:true) | مكونات الواجهة |
| Recharts | 2.x | الرسوم البيانية |
| SQLite | via better-sqlite3 | قاعدة البيانات المحلية |
| Drizzle ORM | latest | ORM + migrations |
| Noto Sans Arabic | Google Fonts | الخط العربي |

## SYSTEM_FLOW
```
[دخل المستخدم]
      ↓
income_sources (راتب + تاريخ علاوة + نسبة)
      ↓  auto-calc on bonus month
[صافي الدخل الشهري]
      ↓
debts (أقساط القروض + بطاقات ائتمانية)
      ↓  PMT formula auto-calc
[دخل ما بعد الديون]
      ↓
projects_funds (مشروع المنزل + صناديق سما وديم)
      ↓  progress bars
[الباقي للميزانية]
      ↓
budget_allocations (توزيع صفري حتى المتبقي = 0)
      ↓
[لوحة التحكم: Net Worth + Cash Flow Chart]
```

## FILE_MAP
```
src/
├── app/
│   ├── layout.tsx              # RTL root، الخط العربي، الشريط الجانبي
│   ├── page.tsx                # لوحة التحكم الرئيسية
│   ├── income/page.tsx         # الوحدة 1: الدخل والعلاوات
│   ├── debts/page.tsx          # الوحدة 2: الديون والائتمان
│   ├── projects/page.tsx       # الوحدة 3: المشاريع والصناديق
│   ├── budget/page.tsx         # الوحدة 4: الميزانية الصفرية
│   └── api/
│       ├── income/route.ts     # CRUD مصادر الدخل
│       ├── debts/route.ts      # CRUD الديون
│       ├── projects/route.ts   # CRUD المشاريع والصناديق
│       ├── budget/route.ts     # CRUD الميزانية
│       └── seed/route.ts       # بيانات افتراضية
├── db/
│   ├── schema.ts               # تعريف الجداول الأربعة
│   └── index.ts                # Drizzle singleton client
└── components/
    ├── nav-sidebar.tsx         # التنقل الجانبي
    ├── net-worth-card.tsx      # بطاقة صافي الثروة
    ├── cash-flow-chart.tsx     # رسم التدفق النقدي
    ├── progress-bar.tsx        # شريط التقدم للصناديق
    └── zero-budget-table.tsx   # جدول الميزانية الصفرية

drizzle.config.ts               # إعداد Drizzle Kit
components.json                 # shadcn config (rtl: true)
finwise.db                      # SQLite database (auto-created)
```

## DATABASE_SCHEMA
- **income_sources**: id, name, base_salary, bonus_month(1-12), bonus_pct, is_active
- **debts**: id, name, type(loan|credit), principal, monthly_payment, interest_rate, start_date, credit_limit, current_balance, due_day
- **projects_funds**: id, name, type(project|fund), target_amount, current_amount, target_date, description, owner(null|سما|ديم)
- **budget_allocations**: id, month, year, category, allocated, spent, income_source_id

## BUSINESS_LOGIC
- **العلاوة (موظف عادي)**: `currentSalary = base_salary * (1 + bonus_pct/100)` عند `bonus_month === currentMonth`
- **محرك المعلم الحكومي (v2)**:
  - الراتب الأساسي: `SALARY_TABLE[rank][level][step]` — من جدول سلم الرواتب المُدمَج
  - العلاوة السنوية: في **يناير** → الانتقال من `step` إلى `step+1` (أو `level+1, step=1` عند نهاية المستوى)
  - استحقاق العلاوة: `raise = getSalaryFromScale(rank, level, step+1) - currentSalary`
  - الرتب: مساعد معلم | معلم ممارس | معلم متقدم | معلم خبير
  - كل رتبة: 3 مستويات × 12 درجة = 36 خانة
- **التأمينات الاجتماعية (GOSI)**: `baseSalary × 9%` (حصة الموظف)
- **ساند (SANED)**: `baseSalary × 1%`
- **الاستقطاع الإجمالي**: `baseSalary × 10%`
- **الراتب الصافي**: `baseSalary - (GOSI + SANED) + allowances`
- **قسط القرض (PMT)**: `P*r*(1+r)^n / ((1+r)^n - 1)` حيث r = monthly_rate, n = terms
- **صافي الثروة**: `Σ(projects_funds.current_amount) - Σ(debts.current_balance)`
- **التدفق النقدي**: `net_income - Σ(debt_payments) - Σ(fund_contributions)`
- **الميزانية الصفرية**: `Σ(allocated) = net_income` (validation enforced)

## NEW_FILES (v2)
- `src/lib/teacher-scale.ts` — محرك سلم رواتب المعلمين (SALARY_TABLE + deductions + raise calc)

