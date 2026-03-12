---
sidebar_position: 3
---

# Integration Examples

Real-world integrations and complete solutions.

## CI/CD Notification System

A skill that integrates with CI/CD pipelines to send notifications.

```typescript
import { sendSlackMessage } from './slack';
import { githubSkill } from './github';

interface CICDInput {
  repo: string;
  branch: string;
  status: string;
  message: string;
}

export const cicdNotificationSkill = {
  name: "cicd_notify",
  description: "Send CI/CD notifications to team channels",

  inputSchema: {
    type: "object" as const,
    properties: {
      repo: {
        type: "string",
        description: "Repository name"
      },
      branch: {
        type: "string",
        description: "Branch name"
      },
      status: {
        type: "string",
        description: "Build status",
        enum: ["success", "failure", "cancelled"]
      },
      message: {
        type: "string",
        description: "Additional message"
      }
    },
    required: ["repo", "branch", "status"]
  },

  handler: async (input: CICDInput) => {
    const { repo, branch, status, message } = input;

    // Determine emoji and color based on status
    const statusConfig = {
      success: { emoji: ':white_check_mark:', color: 'good' },
      failure: { emoji: ':x:', color: 'danger' },
      cancelled: { emoji: ':stop_button:', color: 'warning' }
    };

    const config = statusConfig[status];

    const attachment = {
      attachments: [{
        color: config.color,
        title: `${config emoji} Build ${status} - ${repo}`,
        fields: [
          { title: 'Branch', value: branch, short: true },
          { title: 'Status', value: status, short: true }
        ],
        text: message || '',
        footer: 'CI/CD Bot',
        ts: Math.floor(Date.now() / 1000)
      }]
    };

    // Send to appropriate channel based on status
    const channel = status === 'failure' ? '#deploy-alerts' : '#deployments';

    await sendSlackMessage({
      channel,
      message: '',
      username: 'CI/CD Bot'
    }, attachment);

    return {
      success: true,
      channel,
      status
    };
  }
};
```

---

## Customer Support Triage

Automatically categorize and route support tickets.

```typescript
interface TicketInput {
  subject: string;
  body: string;
  customer_email: string;
}

interface TicketCategory {
  category: string;
  priority: string;
  suggested_action: string;
}

export const supportTriageSkill = {
  name: "triage_ticket",
  description: "Categorize and prioritize support tickets",

  inputSchema: {
    type: "object" as const,
    properties: {
      subject: {
        type: "string",
        description: "Ticket subject"
      },
      body: {
        type: "string",
        description: "Ticket body"
      },
      customer_email: {
        type: "string",
        description: "Customer email"
      }
    },
    required: ["subject", "body"]
  },

  handler: async (input: TicketInput): Promise<TicketCategory> => {
    const text = `${input.subject} ${input.body}`.toLowerCase();

    // Keyword-based categorization
    const categories = {
      billing: ['payment', 'invoice', 'refund', 'charge', 'billing'],
      technical: ['bug', 'error', 'crash', 'broken', 'issue'],
      feature: ['feature', 'request', 'suggestion', 'enhancement'],
      account: ['password', 'login', 'account', 'access']
    };

    const priorities = {
      urgent: ['urgent', 'asap', 'critical', 'emergency', 'down'],
      high: ['important', 'priority', 'soon'],
      normal: []
    };

    // Determine category
    let category = 'general';
    let maxScore = 0;

    for (const [cat, keywords] of Object.entries(categories)) {
      const score = keywords.filter(kw => text.includes(kw)).length;
      if (score > maxScore) {
        maxScore = score;
        category = cat;
      }
    }

    // Determine priority
    let priority = 'normal';
    for (const [pri, keywords] of Object.entries(priorities)) {
      if (keywords.some(kw => text.includes(kw))) {
        priority = pri;
        break;
      }
    }

    // Suggest action
    const actions: Record<string, string> = {
      billing: 'Route to billing team',
      technical: 'Assign to engineering support',
      feature: 'Add to feature requests backlog',
      account: 'Escalate to account management',
      general: 'Respond with standard acknowledgment'
    };

    return {
      category,
      priority,
      suggested_action: actions[category] || 'Review manually'
    };
  }
};
```

---

## Documentation Updater

Automatically update documentation based on code changes.

```typescript
import { readFile, writeFile } from 'fs/promises';
import { exec } from 'child_process';

interface DocUpdateInput {
  source_file: string;
  doc_file: string;
  update_type: string;
}

export const docUpdaterSkill = {
  name: "update_docs",
  description: "Update documentation based on code changes",

  inputSchema: {
    type: "object" as const,
    properties: {
      source_file: {
        type: "string",
        description: "Path to source code file"
      },
      doc_file: {
        type: "string",
        description: "Path to documentation file"
      },
      update_type: {
        type: "string",
        description: "Type of update",
        enum: ["api_reference", "examples", "changelog"]
      }
    },
    required: ["source_file", "doc_file", "update_type"]
  },

  handler: async (input: DocUpdateInput) => {
    const { source_file, doc_file, update_type } = input;

    try {
      // Read source file
      const source = await readFile(source_file, 'utf-8');

      // Extract function/class names
      const functions = source.match(/export\s+(?:async\s+)?function\s+(\w+)/g) || [];
      const classes = source.match(/export\s+class\s+(\w+)/g) || [];
      const interfaces = source.match(/export\s+(?:interface|type)\s+(\w+)/g) || [];

      // Generate documentation section
      let docSection = `\n## ${update_type.replace('_', ' ').toUpperCase()}\n\n`;

      if (update_type === 'api_reference') {
        docSection += '### Functions\n\n';
        functions.forEach(fn => {
          const name = fn.replace('export function ', '');
          docSection += `- \`${name}()\`\n`;
        });

        docSection += '\n### Classes\n\n';
        classes.forEach(cls => {
          const name = cls.replace('export class ', '');
          docSection += `- \`${name}\`\n`;
        });
      }

      // Read existing documentation
      const existingDoc = await readFile(doc_file, 'utf-8');

      // Append or update documentation
      const updatedDoc = existingDoc + docSection;

      // Write updated documentation
      await writeFile(doc_file, updatedDoc, 'utf-8');

      return {
        success: true,
        updated: doc_file,
        sections_added: functions.length + classes.length
      };

    } catch (error: any) {
      return { error: `Failed to update docs: ${error.message}` };
    }
  }
};
```

---

## Database Backup Skill

Automated database backup with notifications.

```typescript
import { exec } from 'child_process';
import { promisify } from 'util';
import { sendSlackMessage } from './slack';

const execAsync = promisify(exec);

interface BackupInput {
  database: string;
  backup_path: string;
  notify_channel?: string;
}

export const databaseBackupSkill = {
  name: "backup_database",
  description: "Create a database backup and notify the team",

  inputSchema: {
    type: "object" as const,
    properties: {
      database: {
        type: "string",
        description: "Database name"
      },
      backup_path: {
        type: "string",
        description: "Path to store backup"
      },
      notify_channel: {
        type: "string",
        description: "Slack channel for notification",
        default: "#database-alerts"
      }
    },
    required: ["database", "backup_path"]
  },

  handler: async (input: BackupInput) => {
    const { database, backup_path, notify_channel = '#database-alerts' } = input;

    const startTime = Date.now();
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const backupFile = `${backup_path}/${database}_${timestamp}.sql.gz`;

    try {
      // Create backup using pg_dump
      const command = `pg_dump ${database} | gzip > ${backupFile}`;

      const { stdout, stderr } = await execAsync(command, {
        timeout: 300000 // 5 minute timeout
      });

      const duration = ((Date.now() - startTime) / 1000).toFixed(2);

      // Get file size
      const statCommand = `stat -f%z "${backupFile}" 2>/dev/null || stat -c%s "${backupFile}"`;
      const { stdout: sizeOutput } = await execAsync(statCommand);
      const sizeBytes = parseInt(sizeOutput.trim());
      const sizeMB = (sizeBytes / 1024 / 1024).toFixed(2);

      // Send notification
      await sendSlackMessage({
        channel: notify_channel,
        message: `✅ Database backup completed`,
        username: 'Backup Bot'
      }, {
        attachments: [{
          color: 'good',
          fields: [
            { title: 'Database', value: database, short: true },
            { title: 'Size', value: `${sizeMB} MB`, short: true },
            { title: 'Duration', value: `${duration}s`, short: true },
            { title: 'Location', value: backupFile, short: false }
          ]
        }]
      });

      return {
        success: true,
        backup_file: backupFile,
        size_mb: sizeMB,
        duration_seconds: duration
      };

    } catch (error: any) {
      // Send failure notification
      await sendSlackMessage({
        channel: notify_channel,
        message: `❌ Database backup failed: ${database}`,
        username: 'Backup Bot'
      }, {
        attachments: [{
          color: 'danger',
          text: error.message
        }]
      });

      return { error: `Backup failed: ${error.message}` };
    }
  }
};
```

---

## Meeting Notes Summarizer

Process and summarize meeting notes.

```typescript
interface MeetingNotesInput {
  notes: string;
  participants?: string[];
  action_items?: string[];
}

export const meetingNotesSkill = {
  name: "summarize_meeting",
  description: "Process and summarize meeting notes",

  inputSchema: {
    type: "object" as const,
    properties: {
      notes: {
        type: "string",
        description: "Raw meeting notes"
      },
      participants: {
        type: "array",
        items: { type: "string" },
        description: "Meeting participants"
      }
    },
    required: ["notes"]
  },

  handler: async (input: MeetingNotesInput) => {
    const { notes, participants = [] } = input;

    // Extract key sections
    const sections = {
      decisions: notes.match(/(?:decided|decision|agreed)[:\s]+([^\n.]+)/gi) || [],
      actionItems: notes.match(/(?:TODO|action|assign|owner)[:\s]+([^\n]+)/gi) || [],
      questions: notes.match(/\?/g)?.length || 0
    };

    // Generate summary
    const summary = {
      date: new Date().toISOString(),
      participants,
      notes_length: notes.length,
      key_decisions: sections.decisions.map(d => d.trim()),
      action_items: sections.actionItems.map(a => a.trim()),
      open_questions: sections.questions
    };

    // Format for sharing
    const formattedSummary = `
## Meeting Summary - ${new Date().toLocaleDateString()}

**Participants:** ${participants.join(', ') || 'Not specified'}

### Key Decisions
${summary.key_decisions.length > 0
  ? summary.key_decisions.map(d => `- ${d}`).join('\n')
  : '- No decisions recorded'}

### Action Items
${summary.action_items.length > 0
  ? summary.action_items.map(a => `- ${a}`).join('\n')
  : '- No action items'}

### Notes
- ${summary.open_questions} questions were raised
- ${notes.length} characters of notes
`;

    return {
      summary: formattedSummary,
      metadata: summary
    };
  }
};
```

---

## Next Steps

- [Best Practices](/docs/resources/best-practices)
- [Troubleshooting](/docs/resources/troubleshooting)
