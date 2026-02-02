---
name: doc-to-markdown
description: Convert documents (docx, pdf, pptx, xlsx, images, html, etc.) to markdown format using Microsoft's MarkItDown library. Use when you need to convert a document to markdown, extract content from office files, or process PDFs and images.
user-invocable: true
allowed-tools: Bash(python3 *)
---

# Document to Markdown Converter

Converts various document formats to markdown using Microsoft's MarkItDown library.

## Supported Formats

- **Office**: Word (.docx), PowerPoint (.pptx), Excel (.xlsx, .xls)
- **Documents**: PDF (.pdf)
- **Images**: PNG, JPG, JPEG (with OCR)
- **Web**: HTML, URL
- **Data**: CSV, JSON, XML
- **Other**: ZIP files, EPub

## When to Use This Skill

- Converting Word documents to markdown
- Extracting text from PDFs
- Processing PowerPoint presentations into text
- Converting HTML pages to markdown
- Extracting structured data from spreadsheets
- OCR on images to extract text

## Instructions

### Method 1: Using markitdown CLI directly (if installed via pipx)

```bash
markitdown $ARGUMENTS
```

### Method 2: Using the Python script

```bash
python3 ~/.claude/skills/doc-to-markdown/scripts/convert.py $ARGUMENTS
```

The script will:
1. Check if markitdown is installed (provides installation instructions if not)
2. Convert the document to markdown
3. Save the output to a file in the current directory with the same name but `.md` extension

## Usage

### Convert a document (output file auto-generated)
```bash
python3 ~/.claude/skills/doc-to-markdown/scripts/convert.py path/to/document.docx
```

This will create `document.md` in the current directory.

### Convert with custom output path
```bash
python3 ~/.claude/skills/doc-to-markdown/scripts/convert.py path/to/document.pdf -o custom-output.md
```

### Convert and display to stdout (no file created)
```bash
python3 ~/.claude/skills/doc-to-markdown/scripts/convert.py path/to/document.docx --stdout
```

## Available Options

- `<file_path>`: Path to the document to convert - **required**
- `-o, --output <path>`: Output file path (default: same name as input with .md extension in current directory)
- `--stdout`: Print to stdout instead of saving to file
- `--help`: Show help message

## Examples

### Convert a Word document
```bash
python3 ~/.claude/skills/doc-to-markdown/scripts/convert.py ~/Documents/report.docx
```
Output: `./report.md`

### Convert a PDF with custom output location
```bash
python3 ~/.claude/skills/doc-to-markdown/scripts/convert.py ~/Downloads/paper.pdf -o ./docs/paper.md
```

### Convert and show result without saving
```bash
python3 ~/.claude/skills/doc-to-markdown/scripts/convert.py image.png --stdout
```

## Installation

**Required:** The `markitdown` Python package must be installed before using this skill.

### Recommended: Using pipx (for system Python)
```bash
brew install pipx
pipx install markitdown
```

Then use the `markitdown` command directly instead of this script:
```bash
markitdown document.docx > output.md
```

### Alternative: Using pip in a virtual environment
```bash
python3 -m venv ~/.venvs/markitdown
~/.venvs/markitdown/bin/pip install 'markitdown[all]'
```

### Alternative: Using pip (if you don't have externally-managed Python)
```bash
pip3 install 'markitdown[all]'
```

For specific format support only:
```bash
pip3 install 'markitdown[pdf,docx,pptx]'
```

## Notes

- Requires Python 3.10 or higher
- First-time use may take a moment to install dependencies
- Image conversion includes OCR capabilities
- PDF conversion preserves text structure when possible
- Large files may take time to process
