# Claude Skills Collection

A collection of custom skills for [Claude Code](https://claude.com/claude-code), Anthropic's official CLI tool. These skills extend Claude's capabilities with specialized operations for document conversion and Confluence integration.

## What are Claude Skills?

Skills are reusable, invocable tools that provide Claude Code with specialized capabilities. When you install a skill, Claude can automatically use it when needed or you can invoke it explicitly using slash commands (e.g., `/doc-to-markdown`).

## Available Skills

### Document Conversion

#### [doc-to-markdown](skills/doc-to-markdown)
Convert various document formats to markdown using Microsoft's MarkItDown library.

**Supported formats:**
- Office documents (Word, PowerPoint, Excel)
- PDFs with text extraction
- Images with OCR
- HTML and web pages
- CSV, JSON, XML
- ZIP files and EPub

**Usage:** `/doc-to-markdown path/to/document.docx`

### Confluence Integration

A suite of skills for reading, writing, and managing Atlassian Confluence pages directly from Claude Code.

#### [confluence-list](skills/confluence-list)
Browse and search for Confluence pages by space, title, or using pagination.

**Usage:** `/confluence-list --space MYSPACE`

#### [confluence-read](skills/confluence-read)
Retrieve the full content and metadata of Confluence pages by ID or title.

**Usage:** `/confluence-read 727875585`

#### [confluence-write](skills/confluence-write)
Create new Confluence pages or update existing ones with HTML content.

**Usage:** `/confluence-write --title "My Page" --space MYSPACE --file content.html`

## Installation

To use these skills with Claude Code:

1. Clone this repository to your local machine:
   ```bash
   git clone https://github.com/yourusername/claude-skills.git
   cd claude-skills
   ```

2. Copy or symlink the skills you want to your Claude configuration directory:
   ```bash
   # Option 1: Copy individual skills
   cp -r skills/doc-to-markdown ~/.claude/skills/
   cp -r skills/confluence-* ~/.claude/skills/

   # Option 2: Symlink for development (changes sync automatically)
   ln -s $(pwd)/skills/doc-to-markdown ~/.claude/skills/doc-to-markdown
   ```

3. For specific skills, follow their individual setup instructions:
   - [doc-to-markdown setup](skills/doc-to-markdown/README.md)
   - [Confluence skills configuration](skills/confluence-read/SKILL.md#configuration)

## Configuration

### Document Conversion
The doc-to-markdown skill requires the `markitdown` Python package. Install it using:
```bash
brew install pipx
pipx install markitdown
```

### Confluence Skills
Confluence skills require a configuration file at `~/.claude/confluence-config.json`:
```json
{
  "domain": "yourcompany",
  "email": "your.email@company.com",
  "apiToken": "your-api-token"
}
```

Get your API token from [Atlassian API tokens](https://id.atlassian.com/manage/api-tokens).

## Usage

Once installed, Claude Code will automatically use these skills when relevant. You can also invoke them explicitly:

```bash
# Convert a document
claude chat "/doc-to-markdown report.docx"

# List Confluence pages
claude chat "/confluence-list --space DOCS"

# Read a Confluence page
claude chat "/confluence-read 'Page Title' --space DOCS"

# Create or update a page
claude chat "/confluence-write --title 'API Docs' --space DOCS --file api.html"
```

Or simply ask Claude to perform these operations naturally:
```bash
claude chat "Convert this PDF to markdown: paper.pdf"
claude chat "Show me all pages in the ENGINEERING space"
claude chat "Read the 'Architecture Overview' page from Confluence"
```

## Development

### Repository Structure
```
claude-skills/
├── skills/
│   ├── doc-to-markdown/     # Document conversion skill
│   ├── confluence-list/      # List Confluence pages
│   ├── confluence-read/      # Read Confluence content
│   └── confluence-write/     # Create/update Confluence pages
└── docs/                     # Documents for converting
```

### Creating New Skills

Each skill directory contains:
- `SKILL.md` - Skill definition and documentation (required)
- Implementation scripts (Python, Node.js, or Bash)
- Examples and usage documentation

See the [Claude Code documentation](https://claude.com/claude-code/docs) for details on creating custom skills.

## License

[MIT License](LICENSE)

## Resources

- [Claude Code Documentation](https://claude.com/claude-code)
- [Creating Custom Skills Guide](https://claude.com/claude-code/docs/skills)
- [Microsoft MarkItDown](https://github.com/microsoft/markitdown)
- [Confluence REST API](https://developer.atlassian.com/cloud/confluence/rest/v2/intro/)
