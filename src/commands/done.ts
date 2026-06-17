import fs from 'node:fs';
import path from 'node:path';
import chalk from 'chalk';
import { parseRalphDoc, moveTaskToDone } from '../parser.js';
import { printTaskBrief } from './next.js';

function findRalphFile(cwd: string): string | null {
  const candidate = path.join(cwd, 'RALPH.md');
  if (fs.existsSync(candidate)) return candidate;
  return null;
}

export function doneCommand(taskSubstring: string, cwd: string = process.cwd()): void {
  const filePath = findRalphFile(cwd);

  if (!filePath) {
    console.error(chalk.red('No RALPH.md found in current directory.'));
    console.log(chalk.gray('Run `ralph init` to create one.'));
    process.exit(1);
  }

  const content = fs.readFileSync(filePath, 'utf8');
  const timestamp = new Date().toISOString();

  const { updated, movedTask } = moveTaskToDone(content, taskSubstring, timestamp);

  if (!movedTask) {
    const doc = parseRalphDoc(content);
    console.error(chalk.red(`No task matching "${taskSubstring}" found in NEXT.`));
    if (doc.nextTasks.length > 0) {
      console.log(chalk.gray('Available tasks:'));
      for (const t of doc.nextTasks) {
        console.log(`  ${chalk.gray('·')} ${t.title}`);
      }
    }
    process.exit(1);
  }

  fs.writeFileSync(filePath, updated, 'utf8');

  console.log('');
  console.log(chalk.green(`Moved to DONE: ${movedTask.title}`));
  console.log(chalk.gray(`Completed at: ${timestamp}`));

  // Show next unblocked task
  const updatedDoc = parseRalphDoc(updated);
  const nextUnblocked = updatedDoc.nextTasks.filter(t => !t.isBlocked);

  if (nextUnblocked.length > 0) {
    console.log('');
    console.log(chalk.bold('Up next:'));
    printTaskBrief(nextUnblocked[0]);
  } else {
    console.log('');
    console.log(chalk.yellow('No more unblocked tasks. Update RALPH.md to continue.'));
  }
}
