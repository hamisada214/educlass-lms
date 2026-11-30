export type UserRole = 'admin' | 'teacher' | 'student';

export interface User {
  id: number;
  name: string;
  email: string;
  role: UserRole;
  avatar?: string | null;
  is_active: boolean;
  created_at?: string;
}

export interface Category {
  id: number;
  name: string;
  slug: string;
  description?: string | null;
  courses_count?: number;
}

export interface Course {
  id: number;
  teacher_id: number;
  category_id?: number | null;
  title: string;
  description: string;
  thumbnail?: string | null;
  thumbnail_url?: string | null;
  course_code: string;
  is_published: boolean;
  created_at?: string;
  teacher?: Pick<User, 'id' | 'name' | 'email'>;
  category?: Pick<Category, 'id' | 'name' | 'slug'> | null;
  enrollments_count?: number;
  materials_count?: number;
  assignments_count?: number;
  completed_materials_count?: number;
  progress_percent?: number;
  materials?: Material[];
  assignments?: Assignment[];
}

export interface Material {
  id: number;
  course_id: number;
  title: string;
  description?: string | null;
  content?: string | null;
  file_path?: string | null;
  file_name?: string | null;
  file_type?: string | null;
  file_url?: string | null;
  order_index: number;
  is_completed?: boolean;
  created_at?: string;
  course?: Pick<Course, 'id' | 'title' | 'course_code'>;
}

export type SubmissionStatus = 'not_submitted' | 'submitted' | 'late' | 'graded';

export interface Submission {
  id: number;
  assignment_id: number;
  student_id: number;
  answer_text?: string | null;
  file_path?: string | null;
  file_name?: string | null;
  file_url?: string | null;
  submitted_at: string;
  status: 'submitted' | 'late' | 'graded';
  score?: number | null;
  feedback?: string | null;
  graded_at?: string | null;
  student?: Pick<User, 'id' | 'name' | 'email'>;
  grader?: Pick<User, 'id' | 'name'> | null;
  assignment?: Pick<Assignment, 'id' | 'course_id' | 'title' | 'due_date' | 'max_score'> & {
    course?: Pick<Course, 'id' | 'title' | 'course_code'>;
  };
}

export interface Assignment {
  id: number;
  course_id: number;
  title: string;
  description: string;
  instruction_file_path?: string | null;
  instruction_file_name?: string | null;
  instruction_file_url?: string | null;
  due_date: string;
  max_score: number;
  submissions_count?: number;
  my_submission?: Submission | null;
  computed_status?: SubmissionStatus;
  created_at?: string;
}

export interface ActivityLog {
  id: number;
  user_id?: number | null;
  action: string;
  description: string;
  created_at: string;
  user?: Pick<User, 'id' | 'name' | 'role'> | null;
}
