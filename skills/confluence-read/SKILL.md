---
name: confluence-read
description: Read a Confluence page by ID or title and display its content. Use when you need to retrieve page content, metadata, or export page data.
user-invocable: true
---

# Confluence Read

Retrieves and displays the content of a specific Confluence page.

## When to Use This Skill

- Reading the full content of a Confluence page
- Extracting page metadata (title, version, space, parent)
- Getting HTML storage format content for analysis or migration
- Retrieving page data in JSON format

## Instructions

Execute the Node.js script with the page identifier (ID or title):

```bash
node .claude/skills/confluence-read/confluence_read.js $ARGUMENTS
```

## Available Options

- `<identifier>`: Page ID (numeric) or page title (string) - **required**
- `--space <key>`: Space key (required when using title instead of ID)
- `--format <format>`: Output format - `text` (default), `json`, or `body`

## Examples

### Read by page ID
```bash
node .claude/skills/confluence-read/confluence_read.js 727875585
```

### Read by title (requires space)
```bash
node .claude/skills/confluence-read/confluence_read.js "Product Requirements" --space PRODUCTDOCS
```

### Get only body content (HTML storage format)
```bash
node .claude/skills/confluence-read/confluence_read.js 727875585 --format body
```

### Get full JSON response
```bash
node .claude/skills/confluence-read/confluence_read.js 727875585 --format json
```

## Output Formats

### Text (default)
Displays:
- Page metadata (title, ID, space, version, parent, URL)
- Full HTML content in Confluence storage format

### Body
Outputs only the HTML content without metadata (useful for piping or processing)

### JSON
Returns the complete API response as JSON

## Content Format

Confluence pages are returned in **HTML Storage Format**, which includes:
- Standard HTML tags (`<p>`, `<h1>`, `<ul>`, etc.)
- Confluence-specific macros (`<ac:structured-macro>`, `<ac:image>`, etc.)
- Rich text formatting and embedded content

## Configuration

Requires `.claude/confluence-config.json` with:
- `domain`: Confluence domain (without .atlassian.net)
- `email`: Your Atlassian account email
- `apiToken`: API token from https://id.atlassian.com/manage/api-tokens

See `.claude/confluence-config.example.json` for template.
