/**
 * VERIFIED PROJECTS — intentionally empty.
 *
 * No verified project photographs or case studies have been supplied yet.
 * Add an entry only when the owner provides genuine project details and
 * permission to publish. Never add fictional projects.
 */
export interface Project {
  id: string;
  title: string;
  location?: string;
  year?: number;
  summary: string;
  imageUrl?: string;
}

export const projects: Project[] = [];
