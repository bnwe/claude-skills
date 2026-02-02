---
name: confluence-list
description: List pages in a Confluence space. Use when you need to browse, search, or discover Confluence pages by space, title, or pagination.
user-invocable: true
---

# Confluence List

Lists pages from your Confluence instance with filtering and pagination options.

## When to Use This Skill

- Browsing pages in a specific Confluence space
- Searching for pages by title
- Discovering available Confluence content
- Getting page IDs for use with other Confluence operations

## Instructions

Execute the JavaScript script with appropriate arguments:

```bash
node .claude/skills/confluence-list/confluence_list.js $ARGUMENTS
```

## Available Options

- `--space <key>`: Filter by space key (e.g., `MYSPACE`)
- `--title <title>`: Filter by page title (partial match)
- `--limit <n>`: Number of results to return (default: 25)
- `--start <n>`: Start index for pagination (default: 0)

## Examples

### List all accessible pages
```bash
node .claude/skills/confluence-list/confluence_list.js
```

### List pages in a specific space
```bash
node .claude/skills/confluence-list/confluence_list.js --space PRODUCTDOCS
```

### Search by title
```bash
node .claude/skills/confluence-list/confluence_list.js --title "Product Requirements"
```

### Paginated results
```bash
node .claude/skills/confluence-list/confluence_list.js --space MYSPACE --limit 50 --start 50
```

## Output Format

The script displays:
- Page ID
- Title
- Space name
- Version number
- Parent page (if applicable)
- Direct URL to the page

## Configuration

Requires `.claude/confluence-config.json` with:
- `domain`: Confluence domain (without .atlassian.net)
- `email`: Your Atlassian account email
- `apiToken`: API token from https://id.atlassian.com/manage/api-tokens

See `.claude/confluence-config.example.json` for template.
