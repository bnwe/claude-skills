# Usage Guide: Document to Markdown Converter

This guide shows how to use the doc-to-markdown skill with Claude Code.

## Quick Start

### 1. Install the skill

Copy to your personal skills folder (available across all projects):
```bash
cp -r skills/doc-to-markdown ~/.claude/skills/
```

Or copy to project-specific skills folder:
```bash
cp -r skills/doc-to-markdown .claude/skills/
```

### 2. Install markitdown

Choose one of these methods:

**Option A: pipx (recommended)**
```bash
brew install pipx
pipx install markitdown
```

**Option B: pip with break-system-packages**
```bash
pip3 install --break-system-packages 'markitdown[all]'
```

**Option C: Virtual environment**
```bash
python3 -m venv ~/.venvs/markitdown
~/.venvs/markitdown/bin/pip install 'markitdown[all]'
```

### 3. Use with Claude

Once installed, Claude will automatically use this skill when you ask to convert documents:

**Example conversations:**

```
You: Convert ~/Documents/report.docx to markdown

Claude: I'll convert that document to markdown using the doc-to-markdown skill.
```

```
You: Extract the content from presentation.pptx and save as markdown

Claude: I'll extract the content from that PowerPoint file...
```

```
You: Turn this PDF into a markdown file
[attach or reference PDF]

Claude: I'll convert the PDF to markdown format...
```

## Manual Invocation

You can also invoke the skill directly with `/doc-to-markdown`:

```
/doc-to-markdown ~/Downloads/document.pdf
```

```
/doc-to-markdown report.docx -o ./docs/report.md
```

## Direct Command Usage

If you installed markitdown via pipx, you can also use it directly from command line:

```bash
markitdown document.docx > output.md
markitdown paper.pdf -o paper.md
```

## Supported File Types

The skill supports these formats:

| Category | Extensions |
|----------|-----------|
| **Office** | .docx, .pptx, .xlsx, .xls |
| **Documents** | .pdf |
| **Images** | .png, .jpg, .jpeg (with OCR) |
| **Web** | .html |
| **Data** | .csv, .json, .xml |
| **Other** | .zip, .epub |

## Examples

### Convert a Word document
```
/doc-to-markdown ~/Documents/quarterly-report.docx
```
Creates `quarterly-report.md` in current directory.

### Convert with custom output location
```
/doc-to-markdown ~/Downloads/whitepaper.pdf -o ./docs/whitepaper.md
```

### View conversion without saving
```
/doc-to-markdown screenshot.png --stdout
```

### Convert multiple documents
```
You: Convert all the .docx files in the reports/ folder to markdown

Claude: I'll convert all Word documents in the reports folder...
```

## Troubleshooting

### "MarkItDown not found" error

Install markitdown first:
```bash
pip3 install --break-system-packages 'markitdown[all]'
```

Or use pipx:
```bash
brew install pipx
pipx install markitdown
```

### Permission errors

If you get permission errors, try installing with `--user` flag or use a virtual environment.

### Python version issues

Requires Python 3.10 or higher. Check your version:
```bash
python3 --version
```

## Integration with Other Skills

This skill works well with other file processing skills:

- Convert documents to markdown, then ask Claude to summarize
- Extract content from PDFs for analysis
- Convert presentations to markdown for documentation
- Process images with OCR for text extraction

## Tips

1. **Batch processing**: Ask Claude to convert multiple files at once
2. **Chain operations**: "Convert this PDF to markdown and then summarize it"
3. **Custom output**: Specify output paths to organize converted files
4. **Preview first**: Use `--stdout` to preview before saving

## Advanced Usage

### Using the Python script directly

```bash
python3 ~/.claude/skills/doc-to-markdown/scripts/convert.py document.docx
python3 ~/.claude/skills/doc-to-markdown/scripts/convert.py paper.pdf -o output.md
python3 ~/.claude/skills/doc-to-markdown/scripts/convert.py image.png --stdout
```

### Scripting and automation

Create a bash function for quick conversions:
```bash
# Add to ~/.bashrc or ~/.zshrc
doc2md() {
    python3 ~/.claude/skills/doc-to-markdown/scripts/convert.py "$@"
}

# Usage:
doc2md report.docx
doc2md presentation.pptx -o slides.md
```

## Getting Help

View help for the conversion script:
```bash
python3 ~/.claude/skills/doc-to-markdown/scripts/convert.py --help
```

Or ask Claude:
```
How do I use the doc-to-markdown skill?
```
