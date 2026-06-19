export interface SessionUser {
  id: number;
  member_code?: string | null;
  full_name: string;
  email: string;
  role: 'member' | 'admin';
}

export interface Book {
  id: number;
  isbn: string | null;
  title: string;
  author: string;
  category: string | null;
  total_copies: number;
  available_copies: number;
  cover_color: string;
  created_at: string;
}

export interface Loan {
  id: number;
  book_id: number;
  user_id: number;
  borrowed_at: string;
  due_at: string;
  returned_at: string | null;
  fine: number;
  status: 'borrowed' | 'returned';
  title?: string;
  author?: string;
  cover_color?: string;
  book_title?: string;
  member_name?: string;
  member_code?: string;
}

export interface Member {
  id: number;
  member_code: string | null;
  full_name: string;
  email: string;
  role: 'member' | 'admin';
  is_active: boolean;
  created_at: string;
}

export interface AdminStats {
  books: number;
  members: number;
  activeLoans: number;
  totalFines: number;
}
