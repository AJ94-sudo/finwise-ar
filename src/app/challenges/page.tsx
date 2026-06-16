import { db } from '@/db';
import { users, challenges } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { ChallengesClient } from '@/components/challenges-client';
import { redirect } from 'next/navigation';

export const metadata = {
  title: 'التحديات والجوائز | FinWise AR',
};

export default async function ChallengesPage() {
  // Usually get user from session. Using user ID 1 for now
  const user = await db.select().from(users).where(eq(users.id, 1)).get();
  
  if (!user) redirect('/auth/login');

  // Seed default challenges if none exist
  let allChallenges = await db.select().from(challenges).all();
  if (allChallenges.length === 0) {
    await db.insert(challenges).values([
      { name: 'تحدي الصفر مصروفات', description: 'لا تسجل أي مصروف لمدى يومين خلال عطلة نهاية الأسبوع.', points: 50, icon: 'shield' },
      { name: 'صندوق الطوارئ الأول', description: 'وفر 1000 ريال في صندوق الطوارئ الخاص بك.', points: 200, icon: 'target' },
      { name: 'باريستا المنزل', description: 'امتنع عن شراء القهوة من المقاهي لمدة 7 أيام متتالية.', points: 100, icon: 'zap' },
    ]);
    allChallenges = await db.select().from(challenges).all();
  }

  return (
    <ChallengesClient 
      userPoints={user.points || 0} 
      userLevel={user.level || 'مبتدئ'} 
      referralCode={user.referralCode || 'N/A'}
      initialChallenges={allChallenges.map(c => ({...c, icon: c.icon || 'trophy', status: 'none'}))}
    />
  );
}
