import fs from 'node:fs';
import path from 'node:path';
import chalk from 'chalk';
import { parseRalphDoc } from '../parser.js';
import { printTaskBrief } from './next.js';

function findRalphFile(cwd: string): string | null {
  const candidate = path.join(cwd, 'RALPH.md');
  if (fs.existsSync(candidate)) return candidate;
  return null;
}

export function briefCommand(taskId: string, cwd: string = process.cwd()): void {
  const filePath = findRalphFile(cwd);

  if (!filePath) {
    console.error(chalk.red('No RALPH.md found in current directory.'));
    console.log(chalk.gray('Run `ralph init` to create one.'));
    process.exit(1);
  }

  const content = fs.readFileSync(filePath, 'utf8');
  const doc = parseRalphDoc(content);

  // Match by id (slug) or case-insensitive title substring
  const task = doc.nextTasks.find(
    t =>
      t.id === taskId ||
      t.title.toLowerCase().includes(taskId.toLowerCase())
  );

  if (!task) {
    console.error(chalk.red(`No task matching "${taskId}" found in NEXT.`));
    if (doc.nextTasks.length > 0) {
      console.log(chalk.gray('Available tasks:'));
      for (const t of doc.nextTasks) {
        console.log(`  ${chalk.gray('·')} ${t.title} ${chalk.gray(`(id: ${t.id})`)}`);
      }
    }
    process.exit(1);
  }

  printTaskBrief(task);
}
