#!/usr/bin/env python3
"""
Convert documents to markdown using Microsoft's MarkItDown library.
"""
import argparse
import os
import subprocess
import sys
from pathlib import Path


def check_and_install_markitdown():
    """Check if markitdown is installed, and install if needed."""
    try:
        import markitdown
        return True
    except ImportError:
        print("MarkItDown not found.", file=sys.stderr)
        print("\nPlease install it using one of these methods:", file=sys.stderr)
        print("\n  Option 1 - Using pipx (recommended for system Python):", file=sys.stderr)
        print("    brew install pipx  # if not already installed", file=sys.stderr)
        print("    pipx install markitdown", file=sys.stderr)
        print("    # Then use: markitdown <file> instead of this script", file=sys.stderr)
        print("\n  Option 2 - Using pip with virtual environment:", file=sys.stderr)
        print("    python3 -m venv ~/.venvs/markitdown", file=sys.stderr)
        print("    ~/.venvs/markitdown/bin/pip install 'markitdown[all]'", file=sys.stderr)
        print("    # Then use: ~/.venvs/markitdown/bin/markitdown <file>", file=sys.stderr)
        print("\n  Option 3 - Break system packages (not recommended):", file=sys.stderr)
        print("    pip3 install --break-system-packages 'markitdown[all]'", file=sys.stderr)
        print("\n  Option 4 - Using conda/mamba:", file=sys.stderr)
        print("    conda create -n markitdown python=3.11", file=sys.stderr)
        print("    conda activate markitdown", file=sys.stderr)
        print("    pip install 'markitdown[all]'", file=sys.stderr)
        return False


def convert_document(input_path: str, output_path: str = None, stdout: bool = False):
    """
    Convert a document to markdown.

    Args:
        input_path: Path to input document
        output_path: Path to output markdown file (optional)
        stdout: If True, print to stdout instead of saving to file
    """
    # Ensure markitdown is installed
    if not check_and_install_markitdown():
        sys.exit(1)

    # Import after ensuring it's installed
    from markitdown import MarkItDown

    # Validate input file
    input_file = Path(input_path)
    if not input_file.exists():
        print(f"Error: Input file not found: {input_path}", file=sys.stderr)
        sys.exit(1)

    # Determine output path if not specified
    if not stdout and output_path is None:
        # Use the same filename but with .md extension in current directory
        output_path = Path.cwd() / f"{input_file.stem}.md"
    elif output_path:
        output_path = Path(output_path)

    try:
        # Convert document
        print(f"Converting: {input_path}", file=sys.stderr)
        md = MarkItDown()
        result = md.convert(str(input_file))

        if stdout:
            # Print to stdout
            print(result.text_content)
        else:
            # Save to file
            output_path.parent.mkdir(parents=True, exist_ok=True)
            output_path.write_text(result.text_content, encoding='utf-8')
            print(f"✓ Conversion complete!", file=sys.stderr)
            print(f"✓ Output saved to: {output_path.absolute()}", file=sys.stderr)

    except Exception as e:
        print(f"Error during conversion: {e}", file=sys.stderr)
        sys.exit(1)


def main():
    parser = argparse.ArgumentParser(
        description="Convert documents to markdown using Microsoft's MarkItDown library.",
        formatter_class=argparse.RawDescriptionHelpFormatter,
        epilog="""
Supported formats:
  - Office: .docx, .pptx, .xlsx, .xls
  - Documents: .pdf
  - Images: .png, .jpg, .jpeg (with OCR)
  - Web: .html, URLs
  - Data: .csv, .json, .xml
  - Other: .zip, .epub

Examples:
  %(prog)s document.docx
  %(prog)s paper.pdf -o output.md
  %(prog)s image.png --stdout
        """
    )

    parser.add_argument(
        'input',
        help='Path to the document to convert'
    )

    parser.add_argument(
        '-o', '--output',
        help='Output markdown file path (default: same name as input with .md extension in current directory)'
    )

    parser.add_argument(
        '--stdout',
        action='store_true',
        help='Print output to stdout instead of saving to file'
    )

    args = parser.parse_args()

    convert_document(args.input, args.output, args.stdout)


if __name__ == '__main__':
    main()
