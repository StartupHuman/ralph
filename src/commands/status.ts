import fs from 'node:fs';
import path from 'node:path';
import chalk from 'chalk';
import { parseRalphDoc } from '../parser.js';

function findRalphFile(cwd: string): string | null {
  const candidate = path.join(cwd, 'RALPH.md');
  if (fs.existsSync(candidate)) return candidate;
  return null;
}

export function statusCommand(cwd: string = process.cwd()): void {
  const filePath = findRalphFile(cwd);

  if (!filePath) {
    console.error(chalk.red('No RALPH.md found in current directory.'));
    console.log(chalk.gray('Run `ralph init` to create one.'));
    process.exit(1);
  }

  const content = fs.readFileSync(filePath, 'utf8');
  const doc = parseRalphDoc(content);

  console.log('');
  console.log(chalk.bold('RALPH STATUS'));
  console.log(chalk.gray('─'.repeat(40)));

  // ACTIVE
  if (doc.activeBlocked || !doc.active) {
    console.log(chalk.bold('ACTIVE:  ') + chalk.gray('(none)'));
  } else {
    const preview = doc.active.split('\n')[0].slice(0, 60);
    console.log(chalk.bold('ACTIVE:  ') + chalk.green(preview));
  }

  // NEXT
  const unblocked = doc.nextTasks.filter(t => !t.isBlocked);
  const blocked = doc.nextTasks.filter(t => t.isBlocked);

  console.log('');
  console.log(
    chalk.bold('NEXT:    ') +
      chalk.cyan(`${doc.nextTasks.length} tasks`) +
      chalk.gray(` (${unblocked.length} ready, ${blocked.length} blocked)`)
  );

  for (const task of doc.nextTasks) {
    const indicator = task.isBlocked ? chalk.red('✗') : chalk.green('✓');
    const label = task.isBlocked
      ? chalk.gray(task.title) + chalk.red(` [blocked: ${task.blockedBy.join(', ')}]`)
      : chalk.white(task.title);
    console.log(`  ${indicator} ${label}`);
  }

  // DONE
  console.log('');
  console.log(
    chalk.bold('DONE:    ') + chalk.gray(`${doc.doneTasks.length} completed`)
  );

  if (doc.doneTasks.length > 0) {
    const recent = doc.doneTasks.slice(-3).reverse();
    for (const entry of recent) {
      const ts = entry.completedAt.slice(0, 10);
      console.log(`  ${chalk.gray('·')} ${chalk.gray(entry.task)} ${chalk.gray(`(${ts})`)}`);
    }
    if (doc.doneTasks.length > 3) {
      console.log(chalk.gray(`  ... and ${doc.doneTasks.length - 3} more`));
    }
  }

  console.log('');

  // Hint
  if (unblocked.length > 0) {
    console.log(chalk.cyan(`Run 'ralph next' to see the next task brief.`));
  } else if (doc.nextTasks.length > 0) {
    console.log(chalk.yellow('All tasks are blocked. Clear blockers to continue.'));
  } else {
    console.log(chalk.yellow('No tasks in NEXT. Add some to RALPH.md.'));
  }
}
