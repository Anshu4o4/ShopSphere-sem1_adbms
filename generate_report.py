import os
import docx
from docx.shared import Inches, Pt, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_TABLE_ALIGNMENT, WD_ALIGN_VERTICAL
from docx.oxml import OxmlElement, parse_xml
from docx.oxml.ns import nsdecls, qn

def create_report():
    doc = docx.Document()

    # Page Setup: Standard A4 with 1-inch margins
    for section in doc.sections:
        section.page_width = Inches(8.27)
        section.page_height = Inches(11.69)
        section.top_margin = Inches(1.0)
        section.bottom_margin = Inches(1.0)
        section.left_margin = Inches(1.0)
        section.right_margin = Inches(1.0)
        section.header_distance = Inches(0.5)
        section.footer_distance = Inches(0.5)
        section.different_first_page_header_footer = True

        # Header on normal pages
        header = section.header
        hp = header.paragraphs[0]
        hp.alignment = WD_ALIGN_PARAGRAPH.RIGHT
        hrun = hp.add_run("ShopSphere — Anshu Yadav (Reg No: 26MCAD08) | Course: 26MCD1L211")
        hrun.font.name = "Times New Roman"
        hrun.font.size = Pt(8.5)
        hrun.font.italic = True
        hrun.font.color.rgb = RGBColor(100, 116, 139)

        # Footer on normal pages with page numbers
        footer = section.footer
        fp = footer.paragraphs[0]
        fp.alignment = WD_ALIGN_PARAGRAPH.RIGHT
        
        frun_l = fp.add_run("Department of MCA, Kristu Jayanti Institute of Technology     |     ")
        frun_l.font.name = "Times New Roman"
        frun_l.font.size = Pt(8.5)
        frun_l.font.color.rgb = RGBColor(100, 116, 139)

        frun_p = fp.add_run("Page ")
        frun_p.font.name = "Times New Roman"
        frun_p.font.size = Pt(8.5)
        frun_p.font.color.rgb = RGBColor(100, 116, 139)

        # XML Field for dynamic Page number
        fld1 = OxmlElement('w:fldSimple')
        fld1.set(qn('w:instr'), 'PAGE')
        fp._p.append(fld1)

        frun_of = fp.add_run(" of ")
        frun_of.font.name = "Times New Roman"
        frun_of.font.size = Pt(8.5)
        frun_of.font.color.rgb = RGBColor(100, 116, 139)

        fld2 = OxmlElement('w:fldSimple')
        fld2.set(qn('w:instr'), 'NUMPAGES')
        fp._p.append(fld2)

    # Styling Helpers
    def format_run(run, font_name="Times New Roman", size_pt=12, bold=False, italic=False, color_rgb=(0,0,0)):
        run.font.name = font_name
        run.font.size = Pt(size_pt)
        run.bold = bold
        run.italic = italic
        run.font.color.rgb = RGBColor(*color_rgb)

    def add_p(doc, text="", style=None, align=WD_ALIGN_PARAGRAPH.JUSTIFY, space_before=0, space_after=5, line_spacing=1.15):
        p = doc.add_paragraph(text, style=style)
        p.alignment = align
        p.paragraph_format.space_before = Pt(space_before)
        p.paragraph_format.space_after = Pt(space_after)
        p.paragraph_format.line_spacing = line_spacing
        return p

    def add_h1(doc, text):
        p = add_p(doc, align=WD_ALIGN_PARAGRAPH.LEFT, space_before=10, space_after=4, line_spacing=1.15)
        p.paragraph_format.keep_with_next = True
        run = p.add_run(text)
        format_run(run, size_pt=15, bold=True, color_rgb=(15, 23, 42)) # Deep Slate/Navy
        return p

    def add_h2(doc, text):
        p = add_p(doc, align=WD_ALIGN_PARAGRAPH.LEFT, space_before=8, space_after=3, line_spacing=1.15)
        p.paragraph_format.keep_with_next = True
        run = p.add_run(text)
        format_run(run, size_pt=13, bold=True, color_rgb=(30, 41, 59))
        return p

    def add_h3(doc, text):
        p = add_p(doc, align=WD_ALIGN_PARAGRAPH.LEFT, space_before=6, space_after=2, line_spacing=1.15)
        p.paragraph_format.keep_with_next = True
        run = p.add_run(text)
        format_run(run, size_pt=11.5, bold=True, color_rgb=(51, 65, 85))
        return p

    def add_body(doc, text, bold_prefix=None, space_after=5):
        p = add_p(doc, align=WD_ALIGN_PARAGRAPH.JUSTIFY, space_before=0, space_after=space_after, line_spacing=1.15)
        if bold_prefix:
            r_pre = p.add_run(bold_prefix)
            format_run(r_pre, size_pt=11, bold=True, color_rgb=(15, 23, 42))
        run = p.add_run(text)
        format_run(run, size_pt=11, bold=False, color_rgb=(30, 41, 59))
        return p

    def add_code(doc, code_str):
        tbl = doc.add_table(rows=1, cols=1)
        tbl.alignment = WD_TABLE_ALIGNMENT.CENTER
        cell = tbl.cell(0, 0)
        tcPr = cell._tc.get_or_add_tcPr()
        tcPr.append(parse_xml(f'<w:shd {nsdecls("w")} w:fill="F8FAFC"/>'))
        borders = parse_xml(
            f'<w:tcBorders {nsdecls("w")}>'
            f'<w:top w:val="none"/>'
            f'<w:left w:val="single" w:sz="18" w:space="0" w:color="0284C7"/>'
            f'<w:bottom w:val="none"/>'
            f'<w:right w:val="none"/>'
            f'</w:tcBorders>'
        )
        tcPr.append(borders)
        tcMar = parse_xml(
            f'<w:tcMar {nsdecls("w")}>'
            f'<w:top w:w="80" w:type="dxa"/>'
            f'<w:left w:w="140" w:type="dxa"/>'
            f'<w:bottom w:w="80" w:type="dxa"/>'
            f'<w:right w:w="140" w:type="dxa"/>'
            f'</w:tcMar>'
        )
        tcPr.append(tcMar)
        cp = cell.paragraphs[0]
        cp.paragraph_format.space_before = Pt(1)
        cp.paragraph_format.space_after = Pt(1)
        cp.paragraph_format.line_spacing = 1.0
        crun = cp.add_run(code_str.strip())
        format_run(crun, font_name="Consolas", size_pt=8.5, color_rgb=(15, 23, 42))
        
        # spacer paragraph
        sp = doc.add_paragraph()
        sp.paragraph_format.space_before = Pt(0)
        sp.paragraph_format.space_after = Pt(3)

    def add_table_data(doc, headers, data, col_widths=None):
        table = doc.add_table(rows=len(data) + 1, cols=len(headers))
        table.alignment = WD_TABLE_ALIGNMENT.CENTER
        tblPr = table._tbl.tblPr
        borders = parse_xml(
            f'<w:tblBorders {nsdecls("w")}>'
            f'<w:top w:val="single" w:sz="6" w:space="0" w:color="CBD5E1"/>'
            f'<w:bottom w:val="single" w:sz="6" w:space="0" w:color="CBD5E1"/>'
            f'<w:insideH w:val="single" w:sz="4" w:space="0" w:color="E2E8F0"/>'
            f'<w:insideV w:val="none"/>'
            f'<w:left w:val="none"/>'
            f'<w:right w:val="none"/>'
            f'</w:tblBorders>'
        )
        tblPr.append(borders)

        # Header row
        hdr_cells = table.rows[0].cells
        for idx, title in enumerate(headers):
            cell = hdr_cells[idx]
            tcPr = cell._tc.get_or_add_tcPr()
            tcPr.append(parse_xml(f'<w:shd {nsdecls("w")} w:fill="1E293B"/>'))
            tcMar = parse_xml(f'<w:tcMar {nsdecls("w")}><w:top w:w="80" w:type="dxa"/><w:bottom w:w="80" w:type="dxa"/><w:left w:w="100" w:type="dxa"/><w:right w:w="100" w:type="dxa"/></w:tcMar>')
            tcPr.append(tcMar)
            p = cell.paragraphs[0]
            p.alignment = WD_ALIGN_PARAGRAPH.CENTER
            p.paragraph_format.space_before = Pt(1)
            p.paragraph_format.space_after = Pt(1)
            p.paragraph_format.line_spacing = 1.0
            r = p.add_run(title)
            format_run(r, size_pt=9.5, bold=True, color_rgb=(255, 255, 255))

        # Data rows
        for row_idx, row_data in enumerate(data):
            row_cells = table.rows[row_idx + 1].cells
            bg_color = "F8FAFC" if row_idx % 2 == 1 else "FFFFFF"
            for col_idx, cell_value in enumerate(row_data):
                cell = row_cells[col_idx]
                tcPr = cell._tc.get_or_add_tcPr()
                tcPr.append(parse_xml(f'<w:shd {nsdecls("w")} w:fill="{bg_color}"/>'))
                tcMar = parse_xml(f'<w:tcMar {nsdecls("w")}><w:top w:w="60" w:type="dxa"/><w:bottom w:w="60" w:type="dxa"/><w:left w:w="100" w:type="dxa"/><w:right w:w="100" w:type="dxa"/></w:tcMar>')
                tcPr.append(tcMar)
                p = cell.paragraphs[0]
                p.alignment = WD_ALIGN_PARAGRAPH.LEFT
                p.paragraph_format.space_before = Pt(1)
                p.paragraph_format.space_after = Pt(1)
                p.paragraph_format.line_spacing = 1.0
                r = p.add_run(str(cell_value))
                format_run(r, size_pt=9.0, bold=False, color_rgb=(30, 41, 59))

        if col_widths:
            for row in table.rows:
                for idx, w in enumerate(col_widths):
                    row.cells[idx].width = Inches(w)

        # spacer paragraph
        sp = doc.add_paragraph()
        sp.paragraph_format.space_before = Pt(0)
        sp.paragraph_format.space_after = Pt(4)

    def add_figure(doc, img_path, caption, width_in=5.8):
        if os.path.exists(img_path):
            p_img = add_p(doc, align=WD_ALIGN_PARAGRAPH.CENTER, space_before=4, space_after=2)
            p_img.paragraph_format.keep_with_next = True
            p_img.add_run().add_picture(img_path, width=Inches(width_in))
            
            p_cap = add_p(doc, align=WD_ALIGN_PARAGRAPH.CENTER, space_before=1, space_after=5)
            r_cap = p_cap.add_run(caption)
            format_run(r_cap, size_pt=9.5, italic=True, bold=True, color_rgb=(71, 85, 105))
        else:
            p_err = add_p(doc, align=WD_ALIGN_PARAGRAPH.CENTER, space_before=4, space_after=4)
            r_err = p_err.add_run(f"[Figure missing: {img_path}]")
            format_run(r_err, size_pt=10, bold=True, color_rgb=(220, 38, 38))

    print("Building 45 Pages...")
    return doc, {
        "add_p": add_p, "add_h1": add_h1, "add_h2": add_h2, "add_h3": add_h3,
        "add_body": add_body, "add_code": add_code, "add_table_data": add_table_data,
        "add_figure": add_figure, "format_run": format_run
    }

print("Base setup ready.")
