---
sidebar_position: 2
---

# Creating GitHub Copilot Skills

Learn to extend GitHub Copilot with custom skills and workflows.

## Understanding Copilot Skills

GitHub Copilot Skills are custom extensions that add specialized capabilities to Copilot.

### Skill Types

1. **Code Skills** - Generate specific code patterns
2. **Review Skills** - Custom code review rules
3. **Workflow Skills** - Automate GitHub Actions
4. **Response Skills** - Custom issue/PR responses

## Creating Your First Skill

### Step 1: Set Up the Project

```bash
mkdir copilot-skill
cd copilot-skill
pnpm init
pnpm add @octokit/rest @actions/core
```

### Step 2: Define a Code Generation Skill

Create `skills/code-skill.ts`:

```typescript
export const reactComponentSkill = {
  name: "react-component",
  description: "Generate a React component with TypeScript",
  trigger: /create a react component/i,
  template: (params: { name: string; props: string[] }) => `
import React from 'react';

interface ${params.name}Props {
  ${params.props.map(p => `${p}: string;`).join('\n  ')}
}

export const ${params.name}: React.FC<${params.name}Props> = (${params.props.join(', ')}) => {
  return (
    <div className="${params.name.toLowerCase()}">
      {/* Component content */}
    </div>
  );
};
  `.trim()
};
```

### Step 3: Define a Review Skill

Create `skills/review-skill.ts`:

```typescript
export const securityReviewSkill = {
  name: "security-review",
  description: "Review code for security issues",
  checks: [
    {
      pattern: /eval\s*\(/,
      message: "Avoid using eval() - potential security risk",
      severity: "high"
    },
    {
      pattern: /innerHTML\s*=/,
      message: "Consider using textContent to prevent XSS",
      severity: "medium"
    },
    {
      pattern: /password|secret|key/i,
      message: "Ensure sensitive data is properly handled",
      severity: "medium"
    }
  ],
  review: (code: string) => {
    const issues = [];
    for (const check of securityReviewSkill.checks) {
      if (check.pattern.test(code)) {
        issues.push(check);
      }
    }
    return issues;
  }
};
```

### Step 4: Create a Workflow Skill

Create `skills/workflow-skill.ts`:

```typescript
export const autoLabelSkill = {
  name: "auto-label",
  description: "Automatically label issues based on content",
  labels: {
    bug: ['error', 'bug', 'broken', 'fail'],
    enhancement: ['feature', 'request', 'improve'],
    documentation: ['doc', 'readme', 'comment'],
    question: ['help', 'question', 'how to']
  },
  analyze: (title: string, body: string) => {
    const text = `${title} ${body}`.toLowerCase();
    const matchedLabels = [];

    for (const [label, keywords] of Object.entries(autoLabelSkill.labels)) {
      if (keywords.some(kw => text.includes(kw))) {
        matchedLabels.push(label);
      }
    }

    return matchedLabels;
  }
};
```

## Registering Skills

### Create Skill Registry

Create `skills/index.ts`:

```typescript
import { reactComponentSkill } from './code-skill';
import { securityReviewSkill } from './review-skill';
import { autoLabelSkill } from './workflow-skill';

export const skills = [
  reactComponentSkill,
  securityReviewSkill,
  autoLabelSkill
];

export function getSkill(name: string) {
  return skills.find(s => s.name === name);
}
```

## Using Skills in GitHub Actions

### Auto Review Action

Create `.github/workflows/auto-review.yml`:

```yaml
name: Auto Review

on:
  pull_request:
    types: [opened, synchronize]

jobs:
  review:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4

      - name: Setup Node
        uses: actions/setup-node@v4
        with:
          node-version: '20'

      - name: Install Dependencies
        run: pnpm install

      - name: Run Security Review
        uses: actions/github-script@v7
        with:
          script: |
            const { securityReviewSkill } = require('./skills');
            const files = await github.rest.pulls.listFiles({
              owner: context.repo.owner,
              repo: context.repo.repo,
              pull_number: context.issue.number
            });

            for (const file of files.data) {
              const issues = securityReviewSkill.review(file.contents);
              for (const issue of issues) {
                github.rest.pulls.createReviewComment({
                  owner: context.repo.owner,
                  repo: context.repo.repo,
                  pull_number: context.issue.number,
                  body: issue.message,
                  path: file.filename,
                  line: 1
                });
              }
            }
```

### Auto Label Action

Create `.github/workflows/auto-label.yml`:

```yaml
name: Auto Label

on:
  issues:
    types: [opened]

jobs:
  label:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/github-script@v7
        with:
          script: |
            const { autoLabelSkill } = require('./skills');

            const issue = await github.rest.issues.get({
              owner: context.repo.owner,
              repo: context.repo.repo,
              issue_number: context.issue.number
            });

            const labels = autoLabelSkill.analyze(
              issue.data.title,
              issue.data.body || ''
            );

            if (labels.length > 0) {
              await github.rest.issues.addLabels({
                owner: context.repo.owner,
                repo: context.repo.repo,
                issue_number: context.issue.number,
                labels: labels
              });
            }
```

## Testing Skills

### Unit Tests

Create `tests/skills.test.ts`:

```typescript
import { securityReviewSkill, autoLabelSkill } from '../skills';

describe('securityReviewSkill', () => {
  it('should detect eval usage', () => {
    const code = 'const result = eval(userInput);';
    const issues = securityReviewSkill.review(code);
    expect(issues).toHaveLength(1);
    expect(issues[0].severity).toBe('high');
  });

  it('should pass clean code', () => {
    const code = 'const result = JSON.parse(input);';
    const issues = securityReviewSkill.review(code);
    expect(issues).toHaveLength(0);
  });
});

describe('autoLabelSkill', () => {
  it('should label bug reports', () => {
    const labels = autoLabelSkill.analyze(
      'App crashes on startup',
      'Getting an error when starting the app'
    );
    expect(labels).toContain('bug');
  });
});
```

## Best Practices

1. **Specific Patterns** - Focus on clear use cases
2. **Test Thoroughly** - Ensure skills work correctly
3. **Document Behavior** - Explain what each skill does
4. **Monitor Performance** - Keep actions fast
5. **Review Regularly** - Update skills as needed

## Next Steps

- Explore [Other Platforms](/docs/platforms/other-platforms/introduction)
- Try [Advanced Tutorials](/docs/tutorials/advanced/multi-agent-systems)
