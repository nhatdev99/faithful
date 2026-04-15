interface StreakData {
  currentStreak: number;
  longestStreak: number;
  totalReadDays: number;
  lastReadDate: string;
  todayReadCompleted: boolean;
}

interface StreakCardProps {
  streak: StreakData;
}

export function StreakCard({ streak }: StreakCardProps) {
  return (
    <div className="bg-[#ffffff] rounded-xl p-8 shadow-[0px_12px_32px_rgba(27,29,14,0.05)] flex flex-col justify-between relative overflow-hidden group h-full">
      <div className="z-10">
        <p className="text-[#775a19] font-bold text-sm tracking-widest uppercase mb-2">Current Streak</p>
        <h3 className="font-serif text-6xl font-bold text-[#00003c] mb-1">{streak.currentStreak}</h3>
        <p className="text-[#464653] font-medium">Days of Continuous Study</p>
      </div>
      <div className="mt-8 z-10 flex gap-1">
        {[...Array(7)].map((_, i) => (
          <div 
            key={i}
            className={`h-1 flex-1 rounded-full ${i < streak.currentStreak % 7 ? 'bg-[#775a19]' : 'bg-[#c6c5d5]/30'}`}
          />
        ))}
      </div>
      <div className="absolute -right-4 -bottom-4 opacity-5 group-hover:opacity-10 transition-opacity">
        <span className="material-symbols-outlined text-[120px]" style={{ fontVariationSettings: "'FILL' 1" }}>
          calendar_today
        </span>
      </div>
    </div>
  );
}