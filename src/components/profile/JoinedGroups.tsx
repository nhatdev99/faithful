interface Group {
  id: string;
  name: string;
  members: number;
  status: "active" | "ended";
  imageUrl: string;
}

interface JoinedGroupsProps {
  groups: Group[];
}

export function JoinedGroups({ groups }: JoinedGroupsProps) {
  return (
    <div className="space-y-6">
      <h3 className="font-serif text-2xl font-bold text-[#00003c]">Cộng Đồng Của Tôi</h3>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {groups.map((group) => (
          <div key={group.id} className="bg-[#f5f5dc] rounded-xl overflow-hidden shadow-sm group">
            <div className="h-32 w-full overflow-hidden">
              <img 
                src={group.imageUrl} 
                alt={group.name}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
            </div>
            <div className="p-6">
              <div className="flex justify-between items-center mb-2">
                <h4 className="font-bold text-[#00003c]">{group.name}</h4>
                <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${
                  group.status === 'active' 
                    ? 'bg-[#c0f0ad] text-[#022100]' 
                    : 'bg-[#eaead1] text-[#464653]'
                }`}>
                  {group.status === 'active' ? 'Active' : 'Ended'}
                </span>
              </div>
              <p className="text-xs text-[#464653] mb-4">{group.members} Thành viên</p>
              <button className="w-full py-2 border border-[#c6c5d5] text-[#00003c] text-xs font-bold rounded-xl hover:bg-[#fbfbe2] transition-colors">
                {group.status === 'active' ? 'View Discussions' : 'View Archive'}
              </button>
            </div>
          </div>
        ))}
        
        {/* Add New Group Card */}
        <div className="bg-[#f5f5dc] rounded-xl flex flex-col items-center justify-center p-6 border-2 border-dashed border-[#c6c5d5]/30 text-center min-h-[280px] hover:border-[#775a19]/50 transition-colors cursor-pointer">
          <div className="w-12 h-12 rounded-full bg-white flex items-center justify-center text-[#775a19] mb-4">
            <span className="material-symbols-outlined">add</span>
          </div>
          <h4 className="font-bold text-[#00003c] mb-1">Khám Phá Nhóm Mới</h4>
          <p className="text-xs text-[#464653]">Find a community that shares your journey.</p>
        </div>
      </div>
    </div>
  );
}