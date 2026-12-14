export type SubjectType = 'Toán' | 'Tiếng Việt' | 'Tin học' | 'Tự nhiên & Xã hội' | 'Tiếng Anh' | 'Kỹ năng sống';

export type GradeType = 'Tất cả' | 'Lớp 1' | 'Lớp 2' | 'Lớp 3' | 'Lớp 4' | 'Lớp 5';

export interface GameItem {
  id: string;
  title: string;
  subject: SubjectType;
  grade: GradeType;
  description: string;
  instructions?: string;
  htmlCode: string;
  thumbnailUrl?: string;
  author?: string;
  playCount: number;
  isFavorite: boolean;
  createdAt: number;
  updatedAt: number;
  isBuiltIn?: boolean;
}

export type SortOption = 'newest' | 'popular' | 'title-asc' | 'title-desc';

export interface FilterState {
  searchQuery: string;
  selectedSubject: SubjectType | 'Tất cả';
  selectedGrade: GradeType;
  onlyFavorites: boolean;
  sortBy: SortOption;
}
