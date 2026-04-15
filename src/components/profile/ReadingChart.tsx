interface ReadingData {
  day: string;
  verses: number;
}

interface ReadingChartProps {
  data: ReadingData[];
}

export function ReadingChart({ data }: ReadingChartProps) {
  const maxVerses = Math.max(...data.map(d => d.verses));

  return (
    <div className="bg-[#f5f5dc] rounded-xl p-8 flex flex-col justify-between h-full">
      <div className="flex justify-between items-start mb-6">
        <div>
          <h4 className="font-serif text-xl font-bold text-[#00003c]">Reading History</h4>
          <p className="text-[#464653] text-sm">Weekly verses read & notes captured</p>
        </div>
        <select className="bg-transparent border-none text-xs font-bold text-[#775a19] focus:ring-0 cursor-pointer">
          <option>This Week</option>
          <option>Last Month</option>
        </select>
      </div>
      
      <div className="flex items-end justify-between h-32 gap-2 lg:gap-4 px-2">
        {data.map((item, index) => (
          <div key={item.day} className="w-full flex flex-col items-center gap-2">
            <div 
              className={`w-full rounded-t-lg transition-all ${index === 2 ? 'bg-[#775a19]' : 'bg-[#00003c]/10'} group relative`}
              style={{ height: `${(item.verses / maxVerses) * 100}%` }}
            >
              <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 bg-[#00003c] text-white text-[10px] px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity">
                {item.verses}
              </div>
            </div>
          </div>
        ))}
      </div>
      
      <div className="flex justify-between mt-4 text-[10px] font-bold text-[#464653] uppercase tracking-widest px-2">
        {data.map((item) => (
          <span key={item.day}>{item.day}</span>
        ))}
      </div>
    </div>
  );
}