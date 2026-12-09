"""Exports docs/final/PLAYBOOK.md to docs/final/decID-Playbook.docx (pandoc), then styles it.

    python3 docs/final/model/export_playbook.py

Pandoc embeds the images and builds the table of contents; python-docx then sets Arial, adds thin
borders and a shaded header row to every table, and asks Word to refresh the table of contents
when the file is opened.
"""
import re
import subprocess
from pathlib import Path

import docx
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.shared import Pt, RGBColor

FINAL = Path(__file__).resolve().parents[1]
SRC = FINAL / "PLAYBOOK.md"
OUT = FINAL / "decID-Playbook.docx"
TMP = FINAL.parents[1] / ".promo-work" / "playbook-docx.md"
TMP.parent.mkdir(exist_ok=True)

# The YAML title block replaces the Markdown H1 and tagline in the Word version.
md = SRC.read_text()
md = md[: md.index("# decID Technology Playbook")] + md[md.index("| | |\n| --- | --- |\n| Live prototype") :]
# §10's prompts appendix: the two final-project briefs, word for word, from the prompt log.
log = (FINAL.parent / "PROMPTS.md").read_text()
briefs = log[log.index("### Prompt 19") :].replace("### Prompt", "#### Prompt")
md = md.replace("<!-- include-final-prompts -->", briefs)
TMP.write_text(md)
subprocess.run(["pandoc", str(TMP), "-o", str(OUT), f"--resource-path={FINAL}", "--toc", "--toc-depth=2", "--shift-heading-level-by=-1", "-f", "markdown"], check=True)

def border(el, tag, val="single", sz="4", color="C7C7CC"):
    b = OxmlElement(f"w:{tag}")
    b.set(qn("w:val"), val)
    b.set(qn("w:sz"), sz)
    b.set(qn("w:space"), "0")
    b.set(qn("w:color"), color)
    el.append(b)


def style(d):
    """Arial throughout, 10 pt body, thin table borders and a shaded header row."""
    for name in ["Normal", "Body Text", "First Paragraph", "Compact", "Title", "Subtitle", "Author", "Date", "Heading 1", "Heading 2", "Heading 3", "Image Caption", "Table Caption", "Block Text", "TOC Heading"]:
        if name in [s.name for s in d.styles]:
            st = d.styles[name]
            st.font.name = "Arial"
            rpr = st.element.get_or_add_rPr()
            fonts = rpr.find(qn("w:rFonts"))
            if fonts is None:
                fonts = OxmlElement("w:rFonts")
                rpr.append(fonts)
            for a in ("w:ascii", "w:hAnsi", "w:cs", "w:eastAsia"):
                fonts.set(qn(a), "Arial")
            for a in ("w:asciiTheme", "w:hAnsiTheme", "w:cstheme", "w:eastAsiaTheme"):
                if fonts.get(qn(a)) is not None:
                    del fonts.attrib[qn(a)]
            if name in ("Normal", "Body Text", "First Paragraph", "Compact"):
                st.font.size = Pt(10)
            if name.startswith("Heading"):
                st.font.color.rgb = RGBColor(0x1D, 0x1D, 0x1F)




    for t in d.tables:
        tblPr = t._tbl.tblPr
        borders = OxmlElement("w:tblBorders")
        for tag in ("top", "left", "bottom", "right", "insideH", "insideV"):
            border(borders, tag)
        tblPr.append(borders)
        if t.rows:
            for cell in t.rows[0].cells:
                tcPr = cell._tc.get_or_add_tcPr()
                shd = OxmlElement("w:shd")
                shd.set(qn("w:val"), "clear")
                shd.set(qn("w:color"), "auto")
                shd.set(qn("w:fill"), "EEF0F4")
                tcPr.append(shd)
                for p in cell.paragraphs:
                    for r in p.runs:
                        r.bold = True
        for row in t.rows:
            for cell in row.cells:
                for p in cell.paragraphs:
                    for r in p.runs:
                        r.font.size = Pt(9)


d = docx.Document(str(OUT))
style(d)
# Refresh fields (the table of contents) when Word opens the file.
settings = d.settings.element
upd = OxmlElement("w:updateFields")
upd.set(qn("w:val"), "true")
settings.append(upd)
d.save(str(OUT))
print(f"wrote {OUT.relative_to(FINAL.parents[1])}: {len(d.tables)} tables, {len(d.inline_shapes)} images, {sum(p.style.name == 'Heading 1' for p in d.paragraphs)} sections")

# PDF copies for the web (/files/): the playbook, and the reflection with the same styles.
def to_pdf(src: Path, out_name: str) -> Path:
    outdir = TMP.parent / "pdf"
    outdir.mkdir(exist_ok=True)
    subprocess.run(["soffice", "--headless", "--convert-to", "pdf", "--outdir", str(outdir), str(src)], check=True, capture_output=True)
    pdf = outdir / (src.stem + ".pdf")
    dest = FINAL / out_name
    pdf.replace(dest)
    return dest


# LibreOffice doesn't fill Word's table-of-contents field, so the PDF is made from a copy with a static
# contents list (the 19 section titles) in place of the field.
heads = re.findall(r"^## (\d+\. .+)$", md, flags=re.M)
static = TMP.with_name("playbook-pdf.md")
first = md.index("\n## 1. ")
static.write_text(md[:first] + "\n\n**Contents**\n\n" + "\n".join(f"- {h.replace('. ', '\\. ', 1)}" for h in heads) + "\n\n" + md[first:])
pdf_docx = TMP.with_name("decID-Playbook.docx")
subprocess.run(["pandoc", str(static), "-o", str(pdf_docx), f"--resource-path={FINAL}", "--shift-heading-level-by=-1", "-f", "markdown", f"--reference-doc={OUT}"], check=True)
pd = docx.Document(str(pdf_docx))
style(pd)
pd.save(str(pdf_docx))
print("wrote", to_pdf(pdf_docx, "decID-Playbook.pdf").relative_to(FINAL.parents[1]))
refl_docx = TMP.parent / "decID-Reflection.docx"
subprocess.run(["pandoc", str(FINAL / "REFLECTION.md"), "-o", str(refl_docx), f"--reference-doc={OUT}", "-f", "markdown"], check=True)
rd = docx.Document(str(refl_docx))
style(rd)
rd.save(str(FINAL / "decID-Reflection.docx"))
print("wrote docs/final/decID-Reflection.docx")
print("wrote", to_pdf(FINAL / "decID-Reflection.docx", "decID-Reflection.pdf").relative_to(FINAL.parents[1]))
