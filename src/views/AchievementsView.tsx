import React from 'react';
import {
  Sparkles,
  Layers,
  CheckCircle2,
  Flame,
  Trophy,
  Crown,
  Award,
  CalendarCheck,
} from 'lucide-react';
import { Achievement } from '../types';

interface AchievementsViewProps {
  achievements: Achievement[];
  consecutiveStreak: number;
}

export const AchievementsView: React.FC<AchievementsViewProps> = ({
  achievements,
  consecutiveStreak,
}) => {
  const iconMap: Record<string, React.ElementType> = {
    Sparkles,
    Layers,
    CheckCircle2,
    Flame,
    Trophy,
    Crown,
    Award,
    CalendarCheck,
  };

  const unlockedCount = achievements.filter((a) => a.isUnlocked).length;
  const totalCount = achievements.length;
  const completionPercent = totalCount ? Math.round((unlockedCount / totalCount) * 100) : 0;

  return (
    <div className="awards">
      <h1 className="page-title">나의 업적</h1>
      <div className="achievement-summary">
        <div>
          <p>달성한 업적</p>
          <strong>{unlockedCount} / {totalCount}개</strong>
          <span>{completionPercent}% 달성</span>
        </div>
        <div>
          <p>연속 기록</p>
          <strong>{consecutiveStreak}일</strong>
          <span>{consecutiveStreak >= 7 ? '7일 연속 달성' : '7일까지 ' + (7 - consecutiveStreak) + '일 남음'}</span>
        </div>
      </div>
      <div className="award-columns">
        {[false,true].map(done => {
          const group = achievements.filter(a => a.isUnlocked === done);
          if (!group.length) return null;
          return (
            <section key={String(done)}>
              <h2>{done ? '달성 완료' : '진행 중'} · {group.length}</h2>
              {group.map(ach => {
                const Icon = iconMap[ach.iconName] || Trophy;
                return (
                  <div key={ach.id} className="award-row">
                    <span className={done ? 'stamp earned' : 'stamp'}><Icon size={23}/></span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 justify-between">
                        <h3 className="font-semibold">{ach.title}</h3>
                        {done ? <CheckCircle2 className="text-emerald-700" size={17}/> : <span className="text-sm">{ach.progressText}</span>}
                      </div>
                      <p className="text-sm text-slate-500 mt-1">{ach.description}</p>
                      {!done && <div className="meter mt-3"><div style={{width: ach.progressPercent + '%'}}/></div>}
                    </div>
                  </div>
                );
              })}
            </section>
          );
        })}
      </div>
    </div>
  );
};
