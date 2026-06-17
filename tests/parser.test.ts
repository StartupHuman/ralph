import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseRalphDoc, moveTaskToDone } from '../src/parser.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const fixturePath = join(__dirname, 'fixtures', 'sample-ralph.md');
const sampleContent = readFileSync(fixturePath, 'utf8');

describe('parseRalphDoc', () => {
  it('parses active section correctly', () => {
    const doc = parseRalphDoc(sampleContent);
    expect(doc.activeBlocked).toBe(false);
    expect(doc.active).toContain('deployment pipeline');
  });

  it('detects no active task when section contains *(none)*', () => {
    const content = `## ACTIVE\n\n*(none)*\n\n## NEXT\n\n## DONE\n`;
    const doc = parseRalphDoc(content);
    expect(doc.activeBlocked).toBe(true);
    expect(doc.active).toBe(null);
  });

  it('parses three NEXT tasks', () => {
    const doc = parseRalphDoc(sampleContent);
    expect(doc.nextTasks).toHaveLength(3);
  });

  it('identifies unblocked tasks correctly', () => {
    const doc = parseRalphDoc(sampleContent);
    const unblocked = doc.nextTasks.filter(t => !t.isBlocked);
    expect(unblocked).toHaveLength(2);
    expect(unblocked[0].title).toBe('Implement OAuth login');
    expect(unblocked[1].title).toBe('Write database migrations');
  });

  it('identifies blocked task correctly', () => {
    const doc = parseRalphDoc(sampleContent);
    const blocked = doc.nextTasks.filter(t => t.isBlocked);
    expect(blocked).toHaveLength(1);
    expect(blocked[0].title).toBe('Deploy to production');
    expect(blocked[0].blockedBy).toContain('Implement OAuth login');
    expect(blocked[0].blockedBy).toContain('Write database migrations');
  });

  it('generates slugified task IDs', () => {
    const doc = parseRalphDoc(sampleContent);
    expect(doc.nextTasks[0].id).toBe('implement-oauth-login');
    expect(doc.nextTasks[1].id).toBe('write-database-migrations');
  });

  it('parses DONE table entries', () => {
    const doc = parseRalphDoc(sampleContent);
    expect(doc.doneTasks).toHaveLength(1);
    expect(doc.doneTasks[0].task).toBe('Set up project repository');
    expect(doc.doneTasks[0].completedAt).toBe('2024-01-10T08:00:00.000Z');
  });

  it('parses empty NEXT section', () => {
    const content = `## ACTIVE\n\n*(none)*\n\n## NEXT\n\n## DONE\n`;
    const doc = parseRalphDoc(content);
    expect(doc.nextTasks).toHaveLength(0);
  });

  it('parses empty DONE section', () => {
    const content = `## ACTIVE\n\n*(none)*\n\n## NEXT\n\n## DONE\n`;
    const doc = parseRalphDoc(content);
    expect(doc.doneTasks).toHaveLength(0);
  });
});

describe('moveTaskToDone', () => {
  it('moves a task to DONE by exact title match', () => {
    const timestamp = '2024-02-01T12:00:00.000Z';
    const { updated, movedTask } = moveTaskToDone(
      sampleContent,
      'Implement OAuth login',
      timestamp
    );

    expect(movedTask).not.toBe(null);
    expect(movedTask?.title).toBe('Implement OAuth login');
    expect(updated).toContain('Implement OAuth login');
    expect(updated).toContain(timestamp);

    // Task should no longer be in NEXT
    const updatedDoc = parseRalphDoc(updated);
    const titles = updatedDoc.nextTasks.map(t => t.title);
    expect(titles).not.toContain('Implement OAuth login');

    // Should be in DONE
    const doneTitles = updatedDoc.doneTasks.map(t => t.task);
    expect(doneTitles).toContain('Implement OAuth login');
  });

  it('matches case-insensitive substring', () => {
    const timestamp = '2024-02-01T12:00:00.000Z';
    const { movedTask } = moveTaskToDone(sampleContent, 'oauth', timestamp);
    expect(movedTask).not.toBe(null);
    expect(movedTask?.title).toBe('Implement OAuth login');
  });

  it('returns null for non-existent task', () => {
    const { movedTask, updated } = moveTaskToDone(
      sampleContent,
      'nonexistent task xyz',
      '2024-02-01T12:00:00.000Z'
    );
    expect(movedTask).toBe(null);
    expect(updated).toBe(sampleContent);
  });

  it('preserves remaining tasks after moving one', () => {
    const timestamp = '2024-02-01T12:00:00.000Z';
    const { updated } = moveTaskToDone(sampleContent, 'OAuth login', timestamp);
    const updatedDoc = parseRalphDoc(updated);

    expect(updatedDoc.nextTasks).toHaveLength(2);
    const titles = updatedDoc.nextTasks.map(t => t.title);
    expect(titles).toContain('Write database migrations');
    expect(titles).toContain('Deploy to production');
  });
});
