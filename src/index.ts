#!/usr/bin/env node
import { Command } from 'commander';
import { initCommand } from './commands/init.js';
import { statusCommand } from './commands/status.js';
import { nextCommand } from './commands/next.js';
import { doneCommand } from './commands/done.js';
import { briefCommand } from './commands/brief.js';

const program = new Command();

program
  .name('ralph')
  .description('Loop engineering runtime — reads RALPH.md and runs your loop')
  .version('0.1.0');

program
  .command('init')
  .description('Scaffold a RALPH.md in the current directory')
  .option('-d, --dir <path>', 'Target directory', process.cwd())
  .action((options: { dir: string }) => {
    initCommand(options.dir);
  });

program
  .command('status')
  .description('Print ACTIVE/NEXT/DONE summary with counts')
  .option('-d, --dir <path>', 'Directory containing RALPH.md', process.cwd())
  .action((options: { dir: string }) => {
    statusCommand(options.dir);
  });

program
  .command('next')
  .description('Print the full brief for the first unblocked NEXT task')
  .option('-d, --dir <path>', 'Directory containing RALPH.md', process.cwd())
  .action((options: { dir: string }) => {
    nextCommand(options.dir);
  });

program
  .command('done <task>')
  .description('Mark a task as done (case-insensitive substring match) and show next brief')
  .option('-d, --dir <path>', 'Directory containing RALPH.md', process.cwd())
  .action((task: string, options: { dir: string }) => {
    doneCommand(task, options.dir);
  });

program
  .command('brief <id>')
  .description('Print the full brief for a specific task by ID or title substring')
  .option('-d, --dir <path>', 'Directory containing RALPH.md', process.cwd())
  .action((id: string, options: { dir: string }) => {
    briefCommand(id, options.dir);
  });

program.parse();
