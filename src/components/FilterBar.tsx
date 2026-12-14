import React from 'react';
import { Search, X, Heart, Calculator, BookOpen, Laptop, Trees, Languages, Palette, Sparkles, ArrowUpDown } from 'lucide-react';
import { SubjectType, GradeType, SortOption } from '../types/game';

interface FilterBarProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
  selectedSubject: SubjectType | 'Tất cả';
  onSubjectChange: (sub: SubjectType | 'Tất cả') => void;
  selectedGrade: GradeType;
  onGradeChange: (grade: GradeType) => void;
  onlyFavorites: boolean;
  onToggleFavorites: () => void;
  sortBy: SortOption;
  onSortChange: (sort: SortOption) => void;
  totalFiltered: number;
}

const SUBJECTS: { label: SubjectType | 'Tất cả'; icon: React.ReactNode; color: string }[] = [
  { label: 'Tất cả', icon: <Sparkles className="w-4 h-4" />, color: 'hover:text-sky-600' },
  { label: 'Toán', icon: <Calculator className="w-4 h-4" />, color: 'hover:text-blue-600' },
  { label: 'Tiếng Việt', icon: <BookOpen className="w-4 h-4" />, color: 'hover:text-rose-600' },
  { label: 'Tin học', icon: <Laptop className="w-4 h-4" />, color: 'hover:text-indigo-600' },
  { label: 'Tự nhiên & Xã hội', icon: <Trees className="w-4 h-4" />, color: 'hover:text-emerald-600' },
  { label: 'Tiếng Anh', icon: <Languages className="w-4 h-4" />, color: 'hover:text-amber-600' },
  { label: 'Kỹ năng sống', icon: <Palette className="w-4 h-4" />, color: 'hover:text-purple-600' },
];

const GRADES: GradeType[] = ['Tất cả', 'Lớp 1', 'Lớp 2', 'Lớp 3', 'Lớp 4', 'Lớp 5'];

export const FilterBar: React.FC<FilterBarProps> = ({
  searchQuery,
  onSearchChange,
  selectedSubject,
  onSubjectChange,
  selectedGrade,
  onGradeChange,
  onlyFavorites,
  onToggleFavorites,
  sortBy,
  onSortChange,
  totalFiltered,
}) => {
  return (
    <div className="space-y-4">
      {/* Search & Main Controls Row */}
      <div className="bg-white rounded-2xl p-3 sm:p-4 border border-sky-100 shadow-sm flex flex-col md:flex-row items-center justify-between gap-3">
        {/* Search Input */}
        <div className="relative w-full md:w-96">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Tìm theo tên game, môn học, bài học..."
            className="w-full pl-10 pr-9 py-2.5 bg-slate-50 border border-slate-200 focus:border-sky-500 focus:bg-white rounded-xl text-sm text-slate-800 placeholder-slate-400 outline-none transition-all"
          />
          {searchQuery && (
            <button
              onClick={() => onSearchChange('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Grade tabs & Favorites & Sort */}
        <div className="flex flex-wrap items-center justify-between md:justify-end gap-2 w-full md:w-auto">
          {/* Grade filter pills */}
          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl overflow-x-auto max-w-full">
            {GRADES.map((grade) => (
              <button
                key={grade}
                onClick={() => onGradeChange(grade)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all whitespace-nowrap cursor-pointer ${
                  selectedGrade === grade
                    ? 'bg-white text-sky-700 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {grade}
              </button>
            ))}
          </div>

          {/* Favorites toggle button */}
          <button
            onClick={onToggleFavorites}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
              onlyFavorites
                ? 'bg-rose-50 text-rose-600 border-rose-200 shadow-xs'
                : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
            }`}
          >
            <Heart
              className={`w-3.5 h-3.5 ${
                onlyFavorites ? 'fill-rose-500 text-rose-500' : 'text-slate-400'
              }`}
            />
            <span>Yêu thích</span>
          </button>

          {/* Sort dropdown */}
          <div className="relative flex items-center">
            <select
              value={sortBy}
              onChange={(e) => onSortChange(e.target.value as SortOption)}
              className="appearance-none bg-white border border-slate-200 text-slate-700 text-xs font-semibold rounded-xl pl-3 pr-8 py-2 outline-none focus:border-sky-500 cursor-pointer hover:bg-slate-50 transition-colors"
            >
              <option value="newest">Mới cập nhật</option>
              <option value="popular">Chơi nhiều nhất</option>
              <option value="title-asc">Tên (A-Z)</option>
              <option value="title-desc">Tên (Z-A)</option>
            </select>
            <ArrowUpDown className="w-3.5 h-3.5 text-slate-400 absolute right-2.5 pointer-events-none" />
          </div>
        </div>
      </div>

      {/* Subjects Category Segmented Buttons */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
        {SUBJECTS.map((sub) => {
          const isActive = selectedSubject === sub.label;
          return (
            <button
              key={sub.label}
              onClick={() => onSubjectChange(sub.label)}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all whitespace-nowrap cursor-pointer shrink-0 border ${
                isActive
                  ? 'bg-sky-500 text-white border-sky-500 shadow-sm shadow-sky-500/20'
                  : 'bg-white text-slate-700 border-slate-200/80 hover:border-sky-300 hover:bg-sky-50/50'
              }`}
            >
              <span className={isActive ? 'text-white' : 'text-slate-500'}>
                {sub.icon}
              </span>
              <span>{sub.label}</span>
            </button>
          );
        })}

        <div className="ml-auto pl-3 text-xs text-slate-500 hidden sm:block shrink-0">
          Tìm thấy <span className="font-bold text-sky-600">{totalFiltered}</span> trò chơi
        </div>
      </div>
    </div>
  );
};
