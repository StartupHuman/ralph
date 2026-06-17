import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import chalk from 'chalk';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export function initCommand(targetDir: string = process.cwd()): void {
  const targetPath = path.join(targetDir, 'RALPH.md');

  if (fs.existsSync(targetPath)) {
    console.log(chalk.yellow(`RALPH.md already exists at ${targetPath}`));
    console.log(chalk.gray('Delete it first if you want a fresh scaffold.'));
    process.exit(1);
  }

  // Template is two levels up from commands/: src/templates/ralph-template.md
  const templatePath = path.join(__dirname, '..', 'templates', 'ralph-template.md');

  if (!fs.existsSync(templatePath)) {
    console.error(chalk.red(`Template not found at ${templatePath}`));
    process.exit(1);
  }

  const template = fs.readFileSync(templatePath, 'utf8');
  fs.writeFileSync(targetPath, template, 'utf8');

  console.log(chalk.green('RALPH.md created.'));
  console.log(chalk.gray(`Path: ${targetPath}`));
  console.log('');
  console.log('Edit RALPH.md to describe your loop, then run:');
  console.log(chalk.cyan('  ralph status'));
  console.log(chalk.cyan('  ralph next'));
}
