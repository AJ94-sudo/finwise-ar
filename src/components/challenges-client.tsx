'use client';

import { useState } from 'react';
import { Trophy, Star, Shield, Zap, Target, Users, Copy, CheckCircle, Plus } from 'lucide-react';

type Challenge = {
  id: number; name: string; description: string; points: number; icon: string; status?: 'active' | 'completed' | 'none';
};

export function ChallengesClient({ userPoints, userLevel, referralCode, initialChallenges }: { userPoints: number, userLevel: string, referralCode: string, initialChallenges: Challenge[] }) {
  const [challenges, setChallenges] = useState<Challenge[]>(initialChallenges);
  const [copied, setCopied] = useState(false);

  const copyReferral = () => {
    navigator.clipboard.writeText(`https://finwise.ar/register?ref=${referralCode}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const getIcon = (iconName: string) => {
    switch (iconName) {
      case 'shield': return <Shield className="text-[#3b82f6]" size={32} />;
      case 'target': return <Target className="text-[#f43f5e]" size={32} />;
      case 'zap': return <Zap className="text-[#eab308]" size={32} />;
      default: return <Trophy className="text-[#eab308]" size={32} />;
    }
  };

  return (
    <div className="page-wrap space-y-8 animate-in fade-in duration-700">
      
      {/* Header Level & Points */}
      <div className="card text-center" style={{ background: 'linear-gradient(135deg, var(--bg-card), rgba(139,92,246,0.05))', border: '1px solid rgba(139,92,246,0.2)' }}>
        <div className="flex flex-col items-center justify-center gap-3">
          <div className="w-20 h-20 rounded-full bg-gradient-to-tr from-[#6366f1] to-[#8b5cf6] flex items-center justify-center shadow-lg shadow-indigo-500/30">
            <Star color="#fff" size={40} fill="#fff" />
          </div>
          <h1 className="text-3xl font-black">{userLevel}</h1>
          <div className="text-[var(--text-muted)] font-bold tracking-widest text-sm uppercase">نقاط الخبرة (XP)</div>
          <div className="text-4xl font-black text-[var(--accent)]">{userPoints} <span className="text-lg">نقطة</span></div>
        </div>
      </div>

      <div className="grid-2">
        {/* Active Challenges */}
        <div className="card">
          <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
            <Trophy className="text-[var(--warning)]" /> التحديات المتاحة
          </h2>
          <div className="space-y-4">
            {challenges.map(c => (
              <div key={c.id} className="flex items-center justify-between p-4 rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)]">
                <div className="flex items-center gap-4">
                  <div className="p-3 bg-[var(--bg-base)] rounded-xl">
                    {getIcon(c.icon)}
                  </div>
                  <div>
                    <div className="font-bold text-[var(--text-primary)]">{c.name}</div>
                    <div className="text-sm text-[var(--text-muted)] mt-1">{c.description}</div>
                  </div>
                </div>
                <div className="flex flex-col items-end gap-2">
                  <span className="text-sm font-black text-[#8b5cf6]">+{c.points} XP</span>
                  <button className="btn text-xs px-3 py-1 bg-[var(--bg-base)] border border-[var(--border)] hover:border-[#8b5cf6] text-[var(--text-primary)] font-bold transition-all">
                    انضمام
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Referral System */}
        <div className="card flex flex-col justify-between" style={{ background: 'linear-gradient(180deg, var(--bg-card), rgba(59,130,246,0.05))' }}>
          <div>
            <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
              <Users className="text-[#3b82f6]" /> برنامج السفراء
            </h2>
            <p className="text-[var(--text-muted)] mb-6 leading-relaxed">
              انشر الوعي المالي! شارك الرابط مع أصدقائك، وعند تسجيلهم سيحصل كل منكما على <strong className="text-[#3b82f6]">500 نقطة</strong> وشارة "السفير المالي" الحصرية.
            </p>
            
            <div className="p-4 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-input)] flex items-center justify-between mb-4">
              <div className="text-[var(--text-primary)] font-mono font-bold tracking-wide text-lg" dir="ltr">
                finwise.ar/?ref={referralCode}
              </div>
              <button onClick={copyReferral} className="p-2 hover:bg-[var(--bg-hover)] rounded-lg transition-colors text-[var(--text-secondary)]">
                {copied ? <CheckCircle className="text-[#10b981]" /> : <Copy />}
              </button>
            </div>
          </div>
          
          <div className="p-4 rounded-xl bg-[#3b82f6]/10 border border-[#3b82f6]/20 flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-[#3b82f6] flex items-center justify-center text-white shrink-0 shadow-lg shadow-blue-500/20">
              <Users size={20} />
            </div>
            <div>
              <div className="font-bold text-[var(--text-primary)] text-sm">الأصدقاء المدعوين</div>
              <div className="text-2xl font-black text-[#3b82f6]">0 <span className="text-xs font-normal text-[var(--text-muted)]">أصدقاء</span></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
