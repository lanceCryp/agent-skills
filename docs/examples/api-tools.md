---
sidebar_position: 2
---

# API Tools Examples

Examples of Agent Skills that integrate with external APIs.

## GitHub API Skill

Interact with GitHub repositories.

```typescript
import 'dotenv/config';

interface GitHubInput {
  owner: string;
  repo: string;
  action: string;
  path?: string;
}

export const githubSkill = {
  name: "github",
  description: "Interact with GitHub repositories",

  inputSchema: {
    type: "object" as const,
    properties: {
      owner: {
        type: "string",
        description: "Repository owner (user or org)"
      },
      repo: {
        type: "string",
        description: "Repository name"
      },
      action: {
        type: "string",
        description: "Action to perform",
        enum: ["info", "files", "read_file"]
      },
      path: {
        type: "string",
        description: "File path (for read_file action)"
      }
    },
    required: ["owner", "repo", "action"]
  },

  handler: async (input: GitHubInput) => {
    const { owner, repo, action, path } = input;
    const token = process.env.GITHUB_TOKEN;

    const headers: Record<string, string> = {
      'Accept': 'application/vnd.github.v3+json'
    };

    if (token) {
      headers['Authorization'] = `token ${token}`;
    }

    const base_url = `https://api.github.com/repos/${owner}/${repo}`;

    try {
      if (action === "info") {
        const response = await fetch(base_url, { headers });
        const data = await response.json();

        return {
          name: data.name,
          description: data.description,
          stars: data.stargazers_count,
          forks: data.forks_count,
          language: data.language,
          updated: data.updated_at
        };

      } else if (action === "files") {
        const response = await fetch(`${base_url}/contents/${path || ''}`, { headers });
        const data = await response.json();

        return data.map((item: any) => ({
          name: item.name,
          type: item.type,
          path: item.path
        }));

      } else if (action === "read_file") {
        if (!path) {
          return { error: "Path is required for read_file action" };
        }

        const response = await fetch(`${base_url}/contents/${path}`, { headers });
        const data = await response.json();

        // Decode base64 content
        const content = Buffer.from(data.content, 'base64').toString('utf-8');

        return {
          path: data.path,
          size: data.size,
          content
        };
      }

      return { error: `Unknown action: ${action}` };
    } catch (error: any) {
      return { error: `GitHub API error: ${error.message}` };
    }
  }
};
```

**Usage:**
- "Show me info about facebook/react repository"
- "List files in the root of microsoft/vscode"
- "Read the package.json from expressjs/express"

---

## Slack Notification Skill

Send messages to Slack channels.

```typescript
import 'dotenv/config';

interface SlackInput {
  channel: string;
  message: string;
  username?: string;
}

export const slackSkill = {
  name: "send_slack_message",
  description: "Send a message to a Slack channel",

  inputSchema: {
    type: "object" as const,
    properties: {
      channel: {
        type: "string",
        description: "Slack channel (e.g., #general)"
      },
      message: {
        type: "string",
        description: "Message to send"
      },
      username: {
        type: "string",
        description: "Username to display",
        default: "Agent Bot"
      }
    },
    required: ["channel", "message"]
  },

  handler: async (input: SlackInput) => {
    const webhookUrl = process.env.SLACK_WEBHOOK_URL;

    if (!webhookUrl) {
      return { error: "SLACK_WEBHOOK_URL not configured" };
    }

    try {
      const response = await fetch(webhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          channel: input.channel,
          username: input.username || 'Agent Bot',
          text: input.message,
          icon_emoji: ':robot_face:'
        })
      });

      if (response.ok) {
        return { success: true, message: "Message sent successfully" };
      } else {
        return { error: `Slack API error: ${response.status}` };
      }
    } catch (error: any) {
      return { error: `Failed to send message: ${error.message}` };
    }
  }
};
```

**Usage:**
- "Send a message to #deployments saying 'Deployment complete'"

---

## Notion Database Skill

Query and update Notion databases.

```typescript
import 'dotenv/config';

interface NotionInput {
  database_id: string;
  action: string;
  query?: Record<string, any>;
  properties?: Record<string, any>;
}

export const notionSkill = {
  name: "notion",
  description: "Query and update Notion databases",

  inputSchema: {
    type: "object" as const,
    properties: {
      database_id: {
        type: "string",
        description: "Notion database ID"
      },
      action: {
        type: "string",
        description: "Action to perform",
        enum: ["query", "create", "update"]
      },
      query: {
        type: "object",
        description: "Query filter (for query action)"
      },
      properties: {
        type: "object",
        description: "Properties to set (for create/update)"
      }
    },
    required: ["database_id", "action"]
  },

  handler: async (input: NotionInput) => {
    const apiKey = process.env.NOTION_API_KEY;
    const { database_id, action, query, properties } = input;

    const headers: Record<string, string> = {
      'Authorization': `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
      'Notion-Version': '2022-06-28'
    };

    try {
      if (action === "query") {
        const response = await fetch(
          `https://api.notion.com/v1/databases/${database_id}/query`,
          {
            method: 'POST',
            headers,
            body: JSON.stringify(query || {})
          }
        );
        const data = await response.json();

        return {
          results: data.results.map((page: any) => ({
            id: page.id,
            properties: page.properties
          })),
          has_more: data.has_more
        };

      } else if (action === "create") {
        const response = await fetch('https://api.notion.com/v1/pages', {
          method: 'POST',
          headers,
          body: JSON.stringify({
            parent: { database_id },
            properties: properties
          })
        });
        return await response.json();

      } else if (action === "update") {
        // Implementation similar to create
        return { error: "Update action not yet implemented" };
      }

      return { error: `Unknown action: ${action}` };
    } catch (error: any) {
      return { error: `Notion API error: ${error.message}` };
    }
  }
};
```

**Usage:**
- "Query my tasks database for incomplete items"
- "Add a new task to the database"

---

## Google Sheets Skill

Read and write Google Sheets data.

```typescript
import { sheets_v4, google } from 'googleapis';

interface SheetsInput {
  spreadsheet_id: string;
  range: string;
  action: string;
  values?: any[][];
}

export const googleSheetsSkill = {
  name: "google_sheets",
  description: "Read and write Google Sheets data",

  inputSchema: {
    type: "object" as const,
    properties: {
      spreadsheet_id: {
        type: "string",
        description: "Google Sheets spreadsheet ID"
      },
      range: {
        type: "string",
        description: "Cell range (e.g., 'Sheet1!A1:B10')"
      },
      action: {
        type: "string",
        description: "Action to perform",
        enum: ["read", "write", "append"]
      },
      values: {
        type: "array",
        description: "Values to write (2D array)"
      }
    },
    required: ["spreadsheet_id", "range", "action"]
  },

  handler: async (input: SheetsInput) => {
    const auth = new google.auth.GoogleAuth({
      scopes: ['https://www.googleapis.com/auth/spreadsheets']
    });

    const sheets = google.sheets({ version: 'v4', auth });

    try {
      if (input.action === "read") {
        const response = await sheets.spreadsheets.values.get({
          spreadsheetId: input.spreadsheet_id,
          range: input.range
        });
        return { values: response.data.values };

      } else if (input.action === "write") {
        const response = await sheets.spreadsheets.values.update({
          spreadsheetId: input.spreadsheet_id,
          range: input.range,
          valueInputOption: 'RAW',
          requestBody: { values: input.values }
        });
        return { updated: response.data.updatedCells };

      } else if (input.action === "append") {
        const response = await sheets.spreadsheets.values.append({
          spreadsheetId: input.spreadsheet_id,
          range: input.range,
          valueInputOption: 'RAW',
          requestBody: { values: input.values }
        });
        return { updated: response.data.updatedCells };
      }

      return { error: `Unknown action: ${input.action}` };
    } catch (error: any) {
      return { error: `Google Sheets error: ${error.message}` };
    }
  }
};
```

**Usage:**
- "Read the data from my budget spreadsheet"
- "Append a new row to the leads sheet"

---

## Next Steps

- [Integrations Examples](/docs/examples/integrations)
- [Best Practices](/docs/resources/best-practices)
