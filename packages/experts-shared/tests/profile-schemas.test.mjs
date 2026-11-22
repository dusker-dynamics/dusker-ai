import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import { test } from "node:test";

// Production bundlers resolve these TypeScript imports. Teach Node's native
// test runner only these two local imports, without changing package semantics.
const hook = registerHooks({ resolve(specifier, context, next) {
  if (context.parentURL?.endsWith('/src/schemas.ts') && ['../src/constants', './constants', './date-only'].includes(specifier)) {
    return next(`${specifier}.ts`, context);
  }
  return next(specifier, context);
} });
const { educationSchema, workExperienceSchema, projectSchema, earningsRecordSchema, quizQuestionSchema } = await import('../src/schemas.ts');
hook.deregister();

test('profile year ranges and optional GPA preserve meaning', () => {
  const education = { school: 'School', degree: 'Degree', startYear: '2020', endYear: '2024', gpa: '' };
  assert.equal(educationSchema.parse(education).gpa, null);
  assert.equal(educationSchema.parse({ ...education, gpa: '0' }).gpa, 0);
  assert.equal(educationSchema.safeParse({ ...education, endYear: '2019' }).success, false);
  assert.equal(workExperienceSchema.parse({ company: 'Company', role: 'Engineer', startYear: 2020, endYear: '' }).endYear, null);
  assert.equal(projectSchema.safeParse({ name: 'Project', startYear: 2020, endYear: 2019 }).success, false);
});

test('financial zero is intentional and blank money is rejected', () => {
  const record = { userId: '00000000-0000-4000-8000-000000000001', amount: '', currency: 'USD', kind: 'earnings', description: 'Test payment', effectiveDate: '2026-11-22', status: 'recorded' };
  for (const amount of ['', ' ', null, -1, Infinity]) assert.equal(earningsRecordSchema.safeParse({ ...record, amount }).success, false);
  assert.equal(earningsRecordSchema.parse({ ...record, amount: '0' }).amount, 0);
});

test('text questions work without choice placeholders; duplicate choices fail', () => {
  const question = { type: 'short_text', prompt: 'Describe your experience', options: [], maxLength: '', required: true };
  assert.equal(quizQuestionSchema.parse(question).maxLength, null);
  assert.equal(quizQuestionSchema.safeParse({ ...question, type: 'multi_choice', options: ['A', 'a'] }).success, false);
  assert.equal(quizQuestionSchema.safeParse({ ...question, type: 'multi_choice', options: ['A', 'B'] }).success, true);
});
