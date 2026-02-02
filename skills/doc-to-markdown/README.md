# Document to Markdown Converter Skill

A Claude Code skill that converts various document formats to markdown using Microsoft's [MarkItDown](https://github.com/microsoft/markitdown) library.

## Features

- **Multiple format support**: docx, pdf, pptx, xlsx, html, images, and more
- **Auto-installation**: Automatically installs the markitdown package if needed
- **Flexible output**: Save to file or print to stdout
- **OCR support**: Extract text from images
- **Zero configuration**: Works out of the box

## Installation

1. Copy the `doc-to-markdown` directory to your Claude skills folder:
   ```bash
   cp -r skills/doc-to-markdown ~/.claude/skills/
   ```

2. The skill will automatically install the required `markitdown` package on first use.

## Usage

### Automatic invocation

Claude will automatically use this skill when you ask to convert documents:

```
Convert ~/Documents/report.docx to markdown
```

```
Extract the text from this PDF and save it as markdown
```

### Manual invocation

You can also invoke it directly:

```
/doc-to-markdown ~/Documents/report.docx
```

```
/doc-to-markdown paper.pdf -o ./docs/paper.md
```

### Command-line usage

You can also run the script directly:

```bash
python ~/.claude/skills/doc-to-markdown/scripts/convert.py document.docx
python ~/.claude/skills/doc-to-markdown/scripts/convert.py paper.pdf -o output.md
python ~/.claude/skills/doc-to-markdown/scripts/convert.py image.png --stdout
```

## Supported Formats

- **Office Documents**: Word (.docx), PowerPoint (.pptx), Excel (.xlsx, .xls)
- **PDF Files**: Extract text and structure
- **Images**: PNG, JPG, JPEG (with OCR capabilities)
- **Web Content**: HTML files
- **Structured Data**: CSV, JSON, XML
- **Archives**: ZIP files, EPub

## Requirements

- Python 3.10 or higher
- The `markitdown` package (installed automatically)

## Options

- `<file_path>`: Path to the document to convert (required)
- `-o, --output <path>`: Custom output file path
- `--stdout`: Print to stdout instead of saving to file
- `--help`: Show help message

## Examples

### Convert a Word document
```bash
/doc-to-markdown ~/Documents/quarterly-report.docx
```
Creates `./quarterly-report.md` in the current directory.

### Convert a PDF to a specific location
```bash
/doc-to-markdown ~/Downloads/research-paper.pdf -o ./docs/research.md
```

### Convert and display without saving
```bash
/doc-to-markdown screenshot.png --stdout
```

## How It Works

1. The skill checks if `markitdown` is installed
2. If not installed, it automatically installs it using pip
3. Converts the document using MarkItDown's conversion engine
4. Saves the markdown output to a file (or stdout if requested)
5. Preserves document structure, formatting, and metadata when possible

## License

This skill uses Microsoft's MarkItDown library, which is MIT licensed.
