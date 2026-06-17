export interface Task {
  id: string;
  title: string;
  body: string;
  blockedBy: string[];
  isBlocked: boolean;
}

export interface DoneEntry {
  task: string;
  completedAt: string;
}

export interface RalphDoc {
  active: string | null;
  activeBlocked: boolean;
  nextTasks: Task[];
  doneTasks: DoneEntry[];
  raw: string;
}

function extractSection(content: string, heading: string): string {
  const lines = content.split('\n');
  const startPattern = new RegExp(`^##\\s+${heading}\\s*$`, 'i');
  const endPattern = /^##\s+/;

  let inSection = false;
  const sectionLines: string[] = [];

  for (const line of lines) {
    if (startPattern.test(line)) {
      inSection = true;
      continue;
    }
    if (inSection && endPattern.test(line)) {
      break;
    }
    if (inSection) {
      sectionLines.push(line);
    }
  }

  return sectionLines.join('\n').trim();
}

function parseNextTasks(section: string): Task[] {
  const tasks: Task[] = [];
  const blocks = section.split(/(?=^####\s)/m).filter(b => b.trim());

  for (const block of blocks) {
    const lines = block.split('\n');
    const titleLine = lines.find(l => l.startsWith('####'));
    if (!titleLine) continue;

    const title = titleLine.replace(/^####\s+/, '').trim();
    const id = title.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');
    const body = lines.slice(1).join('\n').trim();

    // Find **Blocked by:** lines
    const blockedByMatch = body.match(/\*\*Blocked\s+by:\*\*\s*(.+)/i);
    let blockedBy: string[] = [];
    let isBlocked = false;

    if (blockedByMatch) {
      const blockedValue = blockedByMatch[1].trim();
      if (blockedValue.toLowerCase() === 'nothing' || blockedValue === '') {
        isBlocked = false;
        blockedBy = [];
      } else {
        isBlocked = true;
        blockedBy = blockedValue
          .split(/,|;/)
          .map(b => b.trim())
          .filter(Boolean);
      }
    }

    tasks.push({ id, title, body, blockedBy, isBlocked });
  }

  return tasks;
}

function parseDoneTasks(section: string): DoneEntry[] {
  const entries: DoneEntry[] = [];
  const lines = section.split('\n');

  for (const line of lines) {
    // Match markdown table rows: | task | timestamp |
    const match = line.match(/^\|\s*(.+?)\s*\|\s*(.+?)\s*\|/);
    if (!match) continue;
    const [, task, completedAt] = match;
    // Skip header and separator rows
    if (task === 'Task' || task.match(/^-+$/)) continue;
    entries.push({ task: task.trim(), completedAt: completedAt.trim() });
  }

  return entries;
}

export function parseRalphDoc(content: string): RalphDoc {
  const activeSection = extractSection(content, 'ACTIVE');
  const nextSection = extractSection(content, 'NEXT');
  const doneSection = extractSection(content, 'DONE');

  const activeBlocked =
    !activeSection ||
    activeSection.trim() === '' ||
    activeSection.trim() === '*(none)*';

  const active = activeBlocked ? null : activeSection.trim();
  const nextTasks = parseNextTasks(nextSection);
  const doneTasks = parseDoneTasks(doneSection);

  return {
    active,
    activeBlocked,
    nextTasks,
    doneTasks,
    raw: content,
  };
}

export function serializeRalphDoc(doc: RalphDoc, content: string): string {
  return content;
}

/**
 * Move a task from NEXT to DONE.
 * Returns the updated markdown string.
 */
export function moveTaskToDone(
  content: string,
  taskTitle: string,
  timestamp: string
): { updated: string; movedTask: Task | null } {
  const doc = parseRalphDoc(content);

  // Find matching task (case-insensitive substring)
  const match = doc.nextTasks.find(t =>
    t.title.toLowerCase().includes(taskTitle.toLowerCase())
  );

  if (!match) {
    return { updated: content, movedTask: null };
  }

  // Remove the task block from the NEXT section
  const taskHeading = `#### ${match.title}`;
  const lines = content.split('\n');
  const result: string[] = [];
  let skip = false;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];

    if (line.trim() === taskHeading.trim()) {
      skip = true;
      continue;
    }

    // Stop skipping at next #### or ## heading
    if (skip && (line.startsWith('#### ') || line.startsWith('## '))) {
      skip = false;
    }

    if (!skip) {
      result.push(line);
    }
  }

  let updated = result.join('\n');

  // Add to DONE table
  const doneRow = `| ${match.title} | ${timestamp} |`;
  const doneHeaderPattern = /^(##\s+DONE\s*\n(?:\|[^\n]+\|\n)*(?:\|[-| ]+\|\n)?)/m;
  const doneSimplePattern = /^(##\s+DONE\s*\n)/m;

  if (doneHeaderPattern.test(updated)) {
    updated = updated.replace(doneHeaderPattern, `$1${doneRow}\n`);
  } else if (doneSimplePattern.test(updated)) {
    updated = updated.replace(
      doneSimplePattern,
      `$1\n| Task | Completed At |\n|------|---------------|\n${doneRow}\n`
    );
  } else {
    updated += `\n\n## DONE\n\n| Task | Completed At |\n|------|---------------|\n${doneRow}\n`;
  }

  return { updated, movedTask: match };
}
