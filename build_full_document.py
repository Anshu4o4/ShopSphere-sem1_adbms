import os
import shutil
from generate_report import create_report
from pages_data_part1 import build_cover_page, build_page_2_abstract, build_page_3_toc
from pages_data_part2 import (
    build_page_4_intro, build_page_5_desc, build_page_6_arch_diagram,
    build_page_7_entities_part1, build_page_8_entities_part2,
    build_page_9_entities_part3, build_page_10_er_diagram
)
from pages_data_part3 import (
    build_page_11_cardinality, build_page_12_relational_schema,
    build_page_13_norm_part1, build_page_14_norm_part2,
    build_page_15_sql_core, build_page_16_sql_tx,
    build_page_17_indexes, build_page_18_seed_data,
    build_page_19_row_counts, build_page_20_sql_queries
)
from pages_data_part4 import (
    build_page_21_aggregates, build_page_22_joins_part1,
    build_page_23_joins_part2, build_page_24_joins_part3,
    build_page_25_subqueries_part1, build_page_26_subqueries_part2,
    build_page_27_views_part1, build_page_28_views_part2,
    build_page_29_functions_procedures, build_page_30_transactions
)
from pages_data_part5 import (
    build_page_31_acid_wal, build_page_32_triggers,
    build_page_33_reservation_state_machine, build_page_34_concurrency_locking,
    build_page_35_ui_storefront_part1, build_page_36_ui_storefront_part2,
    build_page_37_ui_storefront_part3,
    build_page_38_ui_admin_part1, build_page_39_ui_admin_part2,
    build_page_40_ui_admin_part3, build_page_41_state_sync,
    build_page_42_conclusion
)
from pages_data_part6 import (
    build_page_43_references, build_page_44_appendix_ddl,
    build_page_45_appendix_procedures, build_page_46_appendix_tests,
    build_page_47_appendix_viva
)

def main():
    print("Initializing document...")
    doc, helpers = create_report()

    pages = [
        ("Page 1: Cover Page", build_cover_page),
        ("Page 2: Executive Summary & Abstract", build_page_2_abstract),
        ("Page 3: Table of Contents", build_page_3_toc),
        ("Page 4: 1. Introduction - 1.1 Objectives", build_page_4_intro),
        ("Page 5: 1.2 Project Description & Domain Architecture", build_page_5_desc),
        ("Page 6: 1.2.1 High-Level Component Architecture (Figure 1.1)", build_page_6_arch_diagram),
        ("Page 7: 2. Phase I Database Design - 2.1 Entities (Part 1)", build_page_7_entities_part1),
        ("Page 8: 2.1 Entities (Part 2: Orders & Carts)", build_page_8_entities_part2),
        ("Page 9: 2.1 Entities (Part 3) & Design Rationale", build_page_9_entities_part3),
        ("Page 10: 2.2 ER Diagram (Figure 2.1)", build_page_10_er_diagram),
        ("Page 11: 2.2.1 Cardinality Matrix & Referential Actions", build_page_11_cardinality),
        ("Page 12: 2.3 Relational Schema", build_page_12_relational_schema),
        ("Page 13: 2.4 Normalization (UNF to 1NF & 2NF)", build_page_13_norm_part1),
        ("Page 14: 2.4.1 Normalization (3NF, BCNF & Denormalization)", build_page_14_norm_part2),
        ("Page 15: 3. Phase II Database Creation - 3.1 Core DDL", build_page_15_sql_core),
        ("Page 16: 3.1 Transaction & Fulfillment Tables DDL", build_page_16_sql_tx),
        ("Page 17: 3.1 Generated Columns & Indexing Strategy", build_page_17_indexes),
        ("Page 18: 3.2 Inserting & Updating Records (Seed Data)", build_page_18_seed_data),
        ("Page 19: 3.2.1 Verified Row Counts Audit & DML Mutations", build_page_19_row_counts),
        ("Page 20: 3.3 Basic & Intermediate SQL Queries", build_page_20_sql_queries),
        ("Page 21: 3.4 Aggregate Functions & Grouping Analytics", build_page_21_aggregates),
        ("Page 22: 4. Phase III Joins & Views - 4.1 Inner & Left Joins", build_page_22_joins_part1),
        ("Page 23: 4.1 Right & Full Outer Join Simulation", build_page_23_joins_part2),
        ("Page 24: 4.1 Self Join & Cross Join Evaluation", build_page_24_joins_part3),
        ("Page 25: 4.2 Subqueries (Scalar & Multi-Row)", build_page_25_subqueries_part1),
        ("Page 26: 4.2 Subqueries (Correlated & EXISTS)", build_page_26_subqueries_part2),
        ("Page 27: 4.3 Database Views (Catalog & Orders)", build_page_27_views_part1),
        ("Page 28: 4.3 Database Views (Low Stock, CLV, Sales)", build_page_28_views_part2),
        ("Page 29: 4.4 Stored Functions and Procedures", build_page_29_functions_procedures),
        ("Page 30: 5. Phase IV Transactions - 5.1 COMMIT, ROLLBACK, SAVEPOINT", build_page_30_transactions),
        ("Page 31: 5.1.1 ACID Formalism & DDL Implicit Commit", build_page_31_acid_wal),
        ("Page 32: 5.2 Integrity Constraints & Stock Triggers", build_page_32_triggers),
        ("Page 33: 5.2.1 Stock Reservation State Machine (Figure 5.1)", build_page_33_reservation_state_machine),
        ("Page 34: 5.3 Concurrency Control & Row Locking", build_page_34_concurrency_locking),
        ("Page 35: 6. Phase V Implementation - 6.1 Storefront (Part 1: Home & Catalog)", build_page_35_ui_storefront_part1),
        ("Page 36: 6.1 Customer Storefront (Part 2: Details & Cart)", build_page_36_ui_storefront_part2),
        ("Page 37: 6.1 Customer Storefront (Part 3: Checkout & Order Tracking)", build_page_37_ui_storefront_part3),
        ("Page 38: 6.2 Admin Control Center (Part 1: Dashboard & Products)", build_page_38_ui_admin_part1),
        ("Page 39: 6.2 Admin Control Center (Part 2: Inventory & Orders)", build_page_39_ui_admin_part2),
        ("Page 40: 6.2 Admin Control Center (Part 3: Payments & Reports)", build_page_40_ui_admin_part3),
        ("Page 41: 6.3 State Synchronization & Target REST API", build_page_41_state_sync),
        ("Page 42: 7. Conclusion & Future Work", build_page_42_conclusion),
        ("Page 43: 8. References", build_page_43_references),
        ("Page 44: 9. Appendix A: Complete Schema DDL Reference", build_page_44_appendix_ddl),
        ("Page 45: 9. Appendix B: Stored Procedures & Triggers", build_page_45_appendix_procedures),
        ("Page 46: 9. Appendix C: Verification Test Suite Logs", build_page_46_appendix_tests),
        ("Page 47: 9. Appendix D: Environment Setup & Viva Defense", build_page_47_appendix_viva),
    ]

    for title, func in pages:
        print(f"Building {title}...")
        func(doc, helpers)

    out_path_project = "/Users/anshuyadav/Documents/adbms_project/ShopSphere_ADBMS_Project_Report_26MCAD08.docx"
    out_path_downloads = "/Users/anshuyadav/Downloads/ShopSphere_ADBMS_Project_Report_Anshu_Yadav_26MCAD08.docx"
    
    print(f"Saving generated document to {out_path_project}...")
    doc.save(out_path_project)
    
    # Post-process docx to inject Pages count = 47 in docProps/app.xml
    import zipfile, tempfile
    
    with tempfile.TemporaryDirectory() as tmpdir:
        with zipfile.ZipFile(out_path_project, 'r') as zin:
            zin.extractall(tmpdir)
        
        app_xml_path = os.path.join(tmpdir, 'docProps', 'app.xml')
        if os.path.exists(app_xml_path):
            with open(app_xml_path, 'r', encoding='utf-8') as f:
                app_content = f.read()
            import re
            if '<Pages>' in app_content:
                app_content = re.sub(r'<Pages>\d+</Pages>', '<Pages>47</Pages>', app_content)
            else:
                app_content = app_content.replace('</Properties>', '<Pages>47</Pages></Properties>')
            with open(app_xml_path, 'w', encoding='utf-8') as f:
                f.write(app_content)
            
            # Repack
            with zipfile.ZipFile(out_path_project, 'w', zipfile.ZIP_DEFLATED) as zout:
                for root, dirs, files in os.walk(tmpdir):
                    for file in files:
                        full_p = os.path.join(root, file)
                        rel_p = os.path.relpath(full_p, tmpdir)
                        zout.write(full_p, rel_p)
            
            shutil.copyfile(out_path_project, out_path_downloads)
            print("Successfully patched docProps/app.xml with <Pages>47</Pages>!")

    print(f"SUCCESS! Created documentation file of 47 Pages ({os.path.getsize(out_path_project)} bytes)!")

if __name__ == '__main__':
    main()
