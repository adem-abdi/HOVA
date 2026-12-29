import type { Engineer, EngineerProjectType, EngineerSpecialty } from "@/lib/domain";

export type EngineerSort = "rating" | "experience";
export interface EngineerSearchCriteria {
  name?: string;
  specialty?: EngineerSpecialty;
  neighbourhood?: string;
  minRating?: number;
  minExperience?: number;
  verified?: boolean;
  projectType?: EngineerProjectType;
  sortBy?: EngineerSort;
  limit?: number;
}

export function engineerScore(engineer: Engineer): number {
  return (engineer.review_count * engineer.rating + 5 * engineer.rating) / (engineer.review_count + 5);
}

export function rankEngineers(engineers: Engineer[], criteria: EngineerSearchCriteria = {}): Engineer[] {
  const normalizedName = criteria.name?.trim().toLocaleLowerCase();
  const normalizedArea = criteria.neighbourhood?.trim().toLocaleLowerCase();
  const filtered = engineers.filter((engineer) => {
    if (normalizedName && !engineer.name.toLocaleLowerCase().includes(normalizedName)) return false;
    if (criteria.specialty && engineer.specialty !== criteria.specialty) return false;
    if (normalizedArea && engineer.neighbourhood.toLocaleLowerCase() !== normalizedArea) return false;
    if (criteria.minRating !== undefined && engineer.rating < criteria.minRating) return false;
    if (criteria.minExperience !== undefined && engineer.years_experience < criteria.minExperience) return false;
    if (criteria.verified !== undefined && engineer.verified !== criteria.verified) return false;
    if (criteria.projectType && !engineer.projects.some((project) => project.type === criteria.projectType)) return false;
    return true;
  });
  const sortBy = criteria.sortBy ?? "rating";
  const ordered = [...filtered].sort((a, b) => sortBy === "experience"
    ? b.years_experience - a.years_experience || engineerScore(b) - engineerScore(a)
    : engineerScore(b) - engineerScore(a) || b.review_count - a.review_count || b.years_experience - a.years_experience);
  return ordered.slice(0, Math.min(100, Math.max(1, criteria.limit ?? 8)));
}
