import type {SidebarsConfig} from '@docusaurus/plugin-content-docs';

// This runs in Node.js - Don't use client-side code here (browser APIs, JSX...)

/**
 * Creating a sidebar enables you to:
 - create an ordered group of docs
 - render a sidebar for each doc of that group
 - provide next/previous navigation

 The sidebars can be generated from the filesystem, or explicitly defined here.

 Create as many sidebars as you want.
 */
const sidebars: SidebarsConfig = {
  docs: [
    'intro',
    {
      type: 'category',
      label: 'Getting Started',
      collapsed: false,
      items: [
        'getting-started/what-are-agent-skills',
        'getting-started/why-agent-skills',
        'getting-started/setup-guide',
      ],
    },
    {
      type: 'category',
      label: 'Platforms',
      collapsed: true,
      items: [
        'platforms/overview',
        {
          type: 'category',
          label: 'Claude Code Skills',
          collapsed: true,
          items: [
            'platforms/claude-code-skills/introduction',
            'platforms/claude-code-skills/creating-your-first-skill',
            'platforms/claude-code-skills/advanced-features',
          ],
        },
        {
          type: 'category',
          label: 'Cursor Agents',
          collapsed: true,
          items: [
            'platforms/cursor-agents/introduction',
            'platforms/cursor-agents/creating-skills',
          ],
        },
        {
          type: 'category',
          label: 'GitHub Copilot',
          collapsed: true,
          items: [
            'platforms/github-copilot/introduction',
            'platforms/github-copilot/creating-skills',
          ],
        },
        {
          type: 'category',
          label: 'Other Platforms',
          collapsed: true,
          items: [
            'platforms/other-platforms/introduction',
            'platforms/other-platforms/comparison',
          ],
        },
      ],
    },
    {
      type: 'category',
      label: 'Frameworks',
      collapsed: true,
      items: [
        'frameworks/overview',
        {
          type: 'category',
          label: 'LangChain',
          collapsed: true,
          items: [
            'frameworks/langchain/introduction',
            'frameworks/langchain/building-tools',
          ],
        },
        {
          type: 'category',
          label: 'LlamaIndex',
          collapsed: true,
          items: [
            'frameworks/llama-index/introduction',
            'frameworks/llama-index/building-tools',
          ],
        },
        {
          type: 'category',
          label: 'AutoGen',
          collapsed: true,
          items: [
            'frameworks/autogen/introduction',
            'frameworks/autogen/building-skills',
          ],
        },
      ],
    },
    {
      type: 'category',
      label: 'Tutorials',
      collapsed: true,
      items: [
        {
          type: 'category',
          label: 'Beginner',
          collapsed: true,
          items: [
            'tutorials/beginner/hello-world-skill',
          ],
        },
        {
          type: 'category',
          label: 'Intermediate',
          collapsed: true,
          items: [
            'tutorials/intermediate/api-integration',
          ],
        },
        {
          type: 'category',
          label: 'Advanced',
          collapsed: true,
          items: [
            'tutorials/advanced/multi-agent-systems',
          ],
        },
      ],
    },
    {
      type: 'category',
      label: 'Examples',
      collapsed: true,
      items: [
        'examples/simple-skills',
        'examples/api-tools',
        'examples/integrations',
      ],
    },
    {
      type: 'category',
      label: 'Resources',
      collapsed: true,
      items: [
        'resources/best-practices',
        'resources/troubleshooting',
        'resources/community',
      ],
    },
  ],
};

export default sidebars;
