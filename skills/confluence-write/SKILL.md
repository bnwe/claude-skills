---
name: confluence-write
description: Create or update a Confluence page with content from a file or string. Use when you need to publish documentation, update pages, or create new Confluence content.
user-invocable: true
---

# Confluence Write

Creates new Confluence pages or updates existing ones with HTML content.

## When to Use This Skill

- Creating new Confluence pages
- Updating existing page content
- Publishing documentation to Confluence
- Creating child pages under a parent
- Batch updating multiple pages

## Instructions

Execute the JavaScript script with appropriate arguments:

```bash
node .claude/skills/confluence-write/confluence_write.js $ARGUMENTS
```

## Required Arguments

- `--title <title>`: Page title

**Plus one of:**
- `--file <path>`: File containing HTML content (in Confluence storage format)
- `--content <html>`: HTML content as inline string

## Optional Arguments

- `--page-id <id>`: Update specific page by ID (forces update mode)
- `--space <key>`: Space key (required for new pages)
- `--parent-id <id>`: Parent page ID (creates page as child)
- `--minor-edit`: Mark update as minor edit (doesn't notify watchers)
- `--create`: Force creation of new page even if title exists

## Behavior

**Auto-detect mode (default):**
1. If `--page-id` is provided → updates that specific page
2. Otherwise, searches for existing page by title
3. If found → updates the existing page
4. If not found → creates new page (requires `--space`)

**Force create mode:**
- Use `--create` flag to always create a new page

## Examples

### Create a new page
```bash
node .claude/skills/confluence-write/confluence_write.js \
  --title "Product Requirements" \
  --space PRODUCTDOCS \
  --file requirements.html
```

### Update existing page by ID
```bash
node .claude/skills/confluence-write/confluence_write.js \
  --page-id 727875585 \
  --title "Updated Title" \
  --file content.html
```

### Create or update by title (auto-detect)
```bash
node .claude/skills/confluence-write/confluence_write.js \
  --title "Requirements" \
  --space PRODUCTDOCS \
  --file doc.html
```

### Create child page
```bash
node .claude/skills/confluence-write/confluence_write.js \
  --title "Sub-section" \
  --space PRODUCTDOCS \
  --parent-id 123456 \
  --file content.html
```

### Quick update with inline content
```bash
node .claude/skills/confluence-write/confluence_write.js \
  --title "Quick Update" \
  --page-id 727875585 \
  --content "<p>New paragraph content</p>"
```

### Minor edit (doesn't notify watchers)
```bash
node .claude/skills/confluence-write/confluence_write.js \
  --page-id 727875585 \
  --title "Fix Typo" \
  --file content.html \
  --minor-edit
```

## Content Format

Content must be in **Confluence HTML Storage Format**:

### Common Elements
```html
<p>Paragraph text</p>
<h1>Heading 1</h1>
<h2>Heading 2</h2>
<ul><li>Bullet point</li></ul>
<ol><li>Numbered item</li></ol>
<a href="https://example.com">Link text</a>
<strong>Bold text</strong>
<em>Italic text</em>
```

### Confluence Macros
```html
<ac:structured-macro ac:name="info">
  <ac:rich-text-body>
    <p>Info box content</p>
  </ac:rich-text-body>
</ac:structured-macro>

<ac:structured-macro ac:name="code">
  <ac:parameter ac:name="language">python</ac:parameter>
  <ac:plain-text-body><![CDATA[print("Hello")]]></ac:plain-text-body>
</ac:structured-macro>
```

See [Confluence Storage Format](https://confluence.atlassian.com/doc/confluence-storage-format-790796544.html) for details.

## Output

On success, displays:
- Confirmation message
- Page title and ID
- New version number (for updates)
- Direct URL to the page

## Configuration

Requires `.claude/confluence-config.json` with:
- `domain`: Confluence domain (without .atlassian.net)
- `email`: Your Atlassian account email
- `apiToken`: API token from https://id.atlassian.com/manage/api-tokens

See `.claude/confluence-config.example.json` for template.

## Best Practices

1. **Test with minor edits first**: Use `--minor-edit` when testing to avoid spamming notifications
2. **Use page IDs for updates**: More reliable than title matching
3. **Validate HTML**: Ensure content is valid Confluence storage format
4. **Back up important pages**: Read page content before major updates
5. **Organize with parent pages**: Use `--parent-id` to maintain hierarchy
