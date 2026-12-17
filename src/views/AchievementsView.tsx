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
  Lock,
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
    <div className="space-y-6 animate-in fade-in duration-200">
      <h1 className="page-title">나의 업적</h1>
      <div className="grid md:grid-cols-2 gap-4">
        <section className="summary achievement-summary items-center gap-4">
          <div>
            <h2 className="font-semibold text-emerald-100">달성한 업적</h2>
            <p className="text-3xl font-bold my-2">{unlockedCount} / {totalCount}개</p>
            <p className="text-sm">{unlockedCount === totalCount ? '모든 업적을 달성했어요!' : '다음 목표를 확인해 보세요.'}</p>
          </div>
          <div className="progress-ring">
            <svg viewBox="0 0 100 100" aria-hidden="true">
              <circle cx="50" cy="50" r="45" fill="none" stroke="#ffffff26" strokeWidth="8"/>
              <circle cx="50" cy="50" r="45" fill="none" stroke="#a5edc4" strokeWidth="8" pathLength="100"
                strokeDasharray={completionPercent + ' 100'} transform="rotate(-90 50 50)"/>
            </svg>
            {completionPercent}%
          </div>
        </section>
        <section className="p-5 bg-white border border-slate-200 rounded-3xl">
          <h2 className="flex items-center gap-2 font-bold"><Flame size={19} className="text-orange-600"/>연속 기록</h2>
          <p className="text-2xl font-bold my-2">{consecutiveStreak}일 연속</p>
          <div className="grid grid-cols-7 gap-1 mb-2" aria-hidden="true">
            {Array.from({length: 7}, (_, i) => <span key={i} className={i < consecutiveStreak ? 'rounded h-2 bg-emerald-600' : 'rounded h-2 bg-slate-100'}/>)}
          </div>
          <p className="text-sm text-slate-500">{consecutiveStreak >= 7 ? '7일 연속 기록을 달성했어요!' : '7일 연속 기록까지 ' + (7 - consecutiveStreak) + '일 남았어요.'}</p>
        </section>
      </div>
      {[false, true].map(done => {
        const group = achievements.filter(a => a.isUnlocked === done);
        if (!group.length) return null;
        return <section key={String(done)}>
          <h2 className="text-lg font-bold mb-3">{done ? '달성 완료' : '진행 중'} · {group.length}</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {group.map((ach) => {
              const Icon = iconMap[ach.iconName] || Trophy;
              const isUnlocked = ach.isUnlocked;

              return (
                <div
                  key={ach.id}
                  className={`p-4 sm:p-5 rounded-2xl border transition-all duration-200 flex items-start gap-3.5 relative overflow-hidden ${
                    isUnlocked
                      ? 'bg-white border-emerald-200/90 shadow-sm shadow-emerald-500/5'
                      : 'bg-white border-slate-200'
                  }`}
                >
                  {/* Icon */}
                  <div
                    className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${
                      isUnlocked
                        ? 'bg-emerald-100 text-emerald-800 shadow-sm'
                        : 'bg-slate-200 text-slate-400'
                    }`}
                  >
                    {isUnlocked ? <Icon className="w-5 h-5" /> : <Lock className="w-5 h-5" />}
                  </div>

                  {/* Text & Progress */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <h3
                        className={`font-bold text-base ${
                          isUnlocked ? 'text-slate-900' : 'text-slate-600'
                        }`}
                      >
                        {ach.title}
                      </h3>
                      {isUnlocked && (
                        <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200/60 shrink-0">
                          달성
                        </span>
                      )}
                    </div>

                    <p className="text-sm text-slate-500 mt-1 leading-normal">
                      {ach.description}
                    </p>

                    {/* Progress bar */}
                    <div className="mt-2.5 space-y-1">
                      <div className="w-full bg-slate-200/80 rounded-full h-1.5 overflow-hidden">
                        <div
                          className={`h-1.5 rounded-full transition-all duration-300 ${
                            isUnlocked ? 'bg-emerald-600' : 'bg-emerald-500'
                          }`}
                          style={{ width: `${ach.progressPercent}%` }}
                        />
                      </div>
                      <div className="flex justify-between text-xs text-slate-400">
                        <span>진행도</span>
                        <span className="font-semibold text-slate-600">{ach.progressText}</span>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>;
      })}
    </div>
  );
};
