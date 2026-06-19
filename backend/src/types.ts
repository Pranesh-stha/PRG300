export interface User {
  id: number;
  member_code: string | null;
  full_name: string;
  email: string;
  password: string;
  role: 'member' | 'admin';
  is_active: boolean;
  created_at: string;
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
}

/** Shape of the token payload we hand back to the client. */
export interface SessionPayload {
  id: number;
  full_name: string;
  email: string;
  role: 'member' | 'admin';
}
