import fs from 'node:fs';
import path from 'node:path';
import chalk from 'chalk';
import { parseRalphDoc, Task } from '../parser.js';

function findRalphFile(cwd: string): string | null {
  const candidate = path.join(cwd, 'RALPH.md');
  if (fs.existsSync(candidate)) return candidate;
  return null;
}

export function printTaskBrief(task: Task): void {
  console.log('');
  console.log(chalk.bold.cyan(`NEXT TASK: ${task.title}`));
  console.log(chalk.gray('─'.repeat(50)));
  console.log('');

  const bodyLines = task.body.split('\n');
  for (const line of bodyLines) {
    if (line.startsWith('**') && line.endsWith('**')) {
      console.log(chalk.bold(line.replace(/\*\*/g, '')));
    } else if (line.match(/^\*\*[^*]+\*\*/)) {
      console.log(line.replace(/\*\*([^*]+)\*\*/g, (_, m) => chalk.bold(m)));
    } else {
      console.log(line);
    }
  }

  console.log('');
  console.log(chalk.gray(`When done: ralph done "${task.title}"`));
}

export function nextCommand(cwd: string = process.cwd()): void {
  const filePath = findRalphFile(cwd);

  if (!filePath) {
    console.error(chalk.red('No RALPH.md found in current directory.'));
    console.log(chalk.gray('Run `ralph init` to create one.'));
    process.exit(1);
  }

  const content = fs.readFileSync(filePath, 'utf8');
  const doc = parseRalphDoc(content);

  const unblocked = doc.nextTasks.filter(t => !t.isBlocked);

  if (unblocked.length === 0) {
    if (doc.nextTasks.length > 0) {
      console.log(chalk.yellow('All tasks in NEXT are blocked:'));
      for (const task of doc.nextTasks) {
        console.log(`  ${chalk.red('✗')} ${task.title}: ${task.blockedBy.join(', ')}`);
      }
    } else {
      console.log(chalk.yellow('No tasks in NEXT. Add some to RALPH.md.'));
    }
    process.exit(0);
  }

  printTaskBrief(unblocked[0]);
}
