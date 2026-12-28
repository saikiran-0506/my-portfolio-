import type {
  CertificationEntry,
  EducationEntry,
  ProjectItem,
  SkillGroup,
} from '../data/profile';

export interface ResumeProfileData {
  fullName: string;
  location: string;
  phone: string;
  email: string;
  githubUrl: string;
  linkedinUrl: string;
  portfolioUrl: string;
  summary: string;
  problemSolving: string;
  languages: Array<{ name: string; level: string }>;
}

export interface PortfolioResumeEntryData {
  title: string;
  subtitle: string;
  stack: string[];
  url: string;
  highlights: string[];
}

export function buildAtsResumeText(params: {
  profile: ResumeProfileData;
  portfolioEntry: PortfolioResumeEntryData;
  projects: ProjectItem[];
  skills: SkillGroup[];
  education: EducationEntry[];
  certifications: CertificationEntry[];
}): string {
  const { profile, portfolioEntry, projects, skills, education, certifications } = params;
  const lines: string[] = [];

  lines.push(profile.fullName.toUpperCase());
  lines.push(`${profile.location} | ${profile.phone} | ${profile.email}`);
  lines.push(`Portfolio: ${profile.portfolioUrl}`);
  lines.push(`GitHub: ${profile.githubUrl} | LinkedIn: ${profile.linkedinUrl}`);
  lines.push('');

  lines.push('PROFESSIONAL SUMMARY');
  lines.push(profile.summary);
  lines.push('');

  lines.push('TECHNICAL SKILLS');
  for (const group of skills) {
    lines.push(`${group.label}: ${group.items.join(', ')}`);
  }
  lines.push('');

  lines.push('PROJECTS');
  lines.push(`${portfolioEntry.title} — ${portfolioEntry.subtitle}`);
  lines.push(`Technologies: ${portfolioEntry.stack.join(', ')} | Live: ${portfolioEntry.url}`);
  for (const bullet of portfolioEntry.highlights) {
    lines.push(`- ${bullet}`);
  }
  lines.push('');

  for (const project of projects) {
    lines.push(`${project.title} — ${project.subtitle}`);
    lines.push(`Technologies: ${project.stack.join(', ')}`);
    for (const bullet of project.highlights) {
      lines.push(`- ${bullet}`);
    }
    lines.push('');
  }

  lines.push('EDUCATION');
  for (const entry of education) {
    lines.push(`${entry.degree} | ${entry.period}`);
    lines.push(`${entry.institution} | ${entry.score}`);
  }
  lines.push('');

  lines.push('CERTIFICATIONS & PROBLEM SOLVING');
  for (const cert of certifications) {
    lines.push(`- ${cert.title} — ${cert.issuer}`);
  }
  lines.push(`- ${profile.problemSolving}`);
  lines.push('');

  lines.push('LANGUAGES');
  lines.push(profile.languages.map((l) => `${l.name} (${l.level})`).join(' | '));

  return lines.join('\n');
}
