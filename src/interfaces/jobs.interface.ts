export interface CreatePostDto {
  postId: string;
  text: string;
  images?: string[];
}

export interface JobSalary {
  min: number | null;
  max: number | null;
  currency: string | null;
  period: string | null;
}

export interface JobExtractionResult {
  postId: string;
  is_job: boolean;
  position: string | null;
  company: string | null;
  location: string | null;
  modality: string | null;
  seniority: string | null;
  salary: JobSalary | null;
  technologies: string[];
  score: number;
}
