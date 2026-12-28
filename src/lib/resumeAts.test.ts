import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CERTIFICATIONS,
  EDUCATION,
  PORTFOLIO_RESUME_ENTRY,
  PROFILE,
  PROJECTS,
  SKILL_GROUPS,
} from '../data/profile';
import { buildAtsResumeText } from './resumeAts';

test('buildAtsResumeText outputs clean single-column ATS sections including portfolio URL', () => {
  const output = buildAtsResumeText({
    profile: PROFILE,
    portfolioEntry: PORTFOLIO_RESUME_ENTRY,
    projects: PROJECTS,
    skills: SKILL_GROUPS,
    education: EDUCATION,
    certifications: CERTIFICATIONS,
  });

  assert.ok(output.includes(PROFILE.fullName.toUpperCase()));
  assert.ok(output.includes(PROFILE.email));
  assert.ok(output.includes(PROFILE.phone));
  assert.ok(output.includes(PROFILE.portfolioUrl));
  assert.ok(output.includes(PROFILE.githubUrl));
  assert.ok(output.includes(PROFILE.linkedinUrl));
  assert.ok(output.includes('PROFESSIONAL SUMMARY'));
  assert.ok(output.includes('TECHNICAL SKILLS'));
  assert.ok(output.includes('PROJECTS'));
  assert.ok(output.includes(PORTFOLIO_RESUME_ENTRY.title));
  assert.ok(output.includes('Recovery Time Prediction'));
  assert.ok(output.includes('VoltTrack Pro'));
  assert.ok(output.includes('TaskStream'));
  assert.ok(output.includes('EDUCATION'));
  assert.ok(output.includes('CERTIFICATIONS & PROBLEM SOLVING'));
  assert.ok(output.includes('LANGUAGES'));
});
