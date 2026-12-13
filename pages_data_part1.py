# Pages 1 to 3 Content Builder

import os
from docx.shared import Inches, Pt, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH

def build_cover_page(doc, helpers):
    add_p = helpers["add_p"]
    format_run = helpers["format_run"]

    # Top College Name
    p_inst = add_p(doc, align=WD_ALIGN_PARAGRAPH.CENTER, space_before=15, space_after=3)
    r_inst = p_inst.add_run("KRISTU JAYANTI INSTITUTE OF TECHNOLOGY")
    format_run(r_inst, size_pt=18, bold=True, color_rgb=(15, 23, 42))

    p_dept = add_p(doc, align=WD_ALIGN_PARAGRAPH.CENTER, space_before=0, space_after=18)
    r_dept = p_dept.add_run("Master of Computer Applications")
    format_run(r_dept, size_pt=14, bold=True, color_rgb=(51, 65, 85))

    # College Logo
    logo_path = "/tmp/word/media/image1.jpeg"
    if os.path.exists(logo_path):
        p_logo = add_p(doc, align=WD_ALIGN_PARAGRAPH.CENTER, space_before=10, space_after=20)
        p_logo.add_run().add_picture(logo_path, width=Inches(2.1))

    # Report Header
    p_rep = add_p(doc, align=WD_ALIGN_PARAGRAPH.CENTER, space_before=10, space_after=6)
    r_rep = p_rep.add_run("Project-based Practical Report on")
    format_run(r_rep, size_pt=13, italic=True, color_rgb=(71, 85, 105))

    # Project Title
    p_title = add_p(doc, align=WD_ALIGN_PARAGRAPH.CENTER, space_before=6, space_after=18)
    r_title = p_title.add_run("SHOPSPHERE: ARCHITECTURE AND IMPLEMENTATION OF AN ADVANCED RELATIONAL E-COMMERCE DATABASE SYSTEM WITH REAL-TIME INVENTORY RESERVATION, CONCURRENCY CONTROL, AND COMPREHENSIVE BUSINESS ANALYTICS")
    format_run(r_title, size_pt=15, bold=True, color_rgb=(3, 105, 161))

    # Partial Fulfillment
    p_ful = add_p(doc, align=WD_ALIGN_PARAGRAPH.CENTER, space_before=15, space_after=25)
    r_ful = p_ful.add_run("Submitted in partial fulfilment of the requirements Advanced Database Management System Practical (26MCD1L211) for I Semester during the academic year 2026-27")
    format_run(r_ful, size_pt=11, color_rgb=(51, 65, 85))

    # Submitted by & Guided by in two distinct blocks
    p_sub_hdr = add_p(doc, align=WD_ALIGN_PARAGRAPH.CENTER, space_before=15, space_after=2)
    r_sub_hdr = p_sub_hdr.add_run("Submitted by")
    format_run(r_sub_hdr, size_pt=12, bold=True, color_rgb=(15, 23, 42))

    p_cand = add_p(doc, align=WD_ALIGN_PARAGRAPH.CENTER, space_before=2, space_after=18)
    r_cand1 = p_cand.add_run("Anshu Yadav\n")
    format_run(r_cand1, size_pt=13, bold=True, color_rgb=(15, 23, 42))
    r_cand2 = p_cand.add_run("Reg. No.: 26MCAD08")
    format_run(r_cand2, size_pt=12, bold=True, color_rgb=(71, 85, 105))

    p_gui_hdr = add_p(doc, align=WD_ALIGN_PARAGRAPH.CENTER, space_before=10, space_after=2)
    r_gui_hdr = p_gui_hdr.add_run("Under the guidance of")
    format_run(r_gui_hdr, size_pt=12, bold=True, color_rgb=(15, 23, 42))

    p_gui = add_p(doc, align=WD_ALIGN_PARAGRAPH.CENTER, space_before=2, space_after=0)
    r_gui = p_gui.add_run("Dr.T.Ebanesar")
    format_run(r_gui, size_pt=13, bold=True, color_rgb=(15, 23, 42))

    doc.add_page_break()


def build_page_2_abstract(doc, helpers):
    add_h1 = helpers["add_h1"]
    add_h2 = helpers["add_h2"]
    add_body = helpers["add_body"]
    add_table_data = helpers["add_table_data"]

    add_h1(doc, "Executive Summary & System Abstract")
    add_body(doc, "In contemporary enterprise e-commerce environments, database architectures must reconcile high-throughput transaction processing with stringent transactional consistency, complex analytical reporting, and multi-tenant operational security. Classical e-commerce implementations frequently succumb to catastrophic operational anomalies—most notably inventory overselling under high concurrency, cascading data corruption during order lifecycle transitions, and the silent loss of historic pricing records when master product catalogs are updated. ShopSphere was engineered specifically to solve these fundamental relational database challenges within the rigorous curricular framework of Advanced Database Management Systems (26MCD1L211).")
    
    add_body(doc, "The ShopSphere platform features a multi-tiered architecture comprising an industrial-grade relational database layer implemented on MySQL 8.0/9.x (verified end-to-end with zero errors on MySQL 9.7.1) and a modern, highly responsive Single-Page Application (SPA) frontend developed using React 19, Tailwind CSS v4, Lucide Icons, and Recharts. The underlying database schema encompasses 15 meticulously normalized relational tables governed by 21 foreign key constraints, 8 declarative CHECK constraints, 12 UNIQUE candidate key definitions, and automated virtual generated columns for stock availability computation.")

    add_body(doc, "Crucially, ShopSphere encapsulates critical business workflows directly within the database management system through stored procedures (`sp_checkout`, `sp_cancel_order`, `sp_process_payment`), deterministic stored functions (`fn_available_stock`, `fn_order_total`, `fn_validate_coupon`, `fn_calculate_coupon_discount`), and an automated trigger-driven inventory reservation engine (`trg_cart_items_insert_reserve`, `trg_cart_items_update_reserve`, `trg_cart_items_delete_release`, `trg_orders_after_insert_consume`, `trg_order_items_after_insert_consume`). This design guarantees that physical stock is reserved in real time the moment a customer places an item into their cart, preventing race conditions and overselling without requiring distributed locking at the application layer.")

    add_h2(doc, "Key Verified Architectural Metrics")
    headers = ["System Dimension", "Engineered Specification", "Verification Status & Empirical Evidence"]
    data = [
        ["Database Engine & Version", "MySQL 8.0+ / InnoDB (ACID compliant)", "Executed with 0 errors on MySQL 9.7.1"],
        ["Relational Entities", "15 Normalized Relations (BCNF compliant)", "100% verified table creation & schema integrity"],
        ["Integrity Constraints", "21 Foreign Keys, 8 CHECKs, 12 UNIQUE keys", "Enforced at database engine level; 0 orphan rows"],
        ["Procedural Database Layer", "4 Stored Functions, 3 SPs, 5 Triggers", "Verified reservation & checkout rollback workflows"],
        ["Business Analytics Layer", "5 Production SQL Analytical Views", "Instant querying of CLV, low stock, category sales"],
        ["Frontend Presentation Tier", "React 19 SPA, Tailwind CSS v4, Recharts", "Customer storefront & complete /admin dashboard"],
        ["Concurrency Architecture", "Pessimistic Row Locking (`SELECT ... FOR UPDATE`)", "Verified race condition mitigation under concurrent load"]
    ]
    add_table_data(doc, headers, data, [2.0, 2.3, 2.2])

    add_body(doc, "This documentation provides a comprehensive, rigorous academic and practical exposition of ShopSphere across all five mandatory developmental phases: conceptual and logical database design, physical implementation and querying, complex data transformations and analytical views, ACID transaction management and concurrency controls, and full-stack application realization with verified interface screenshots.")
    doc.add_page_break()


def build_page_3_toc(doc, helpers):
    add_h1 = helpers["add_h1"]
    add_table_data = helpers["add_table_data"]

    add_h1(doc, "Table of Contents")
    headers = ["S. No.", "Topics", "Page No."]
    data = [
        ["1", "Introduction", "4"],
        ["1.1", "Objectives", "4"],
        ["1.2", "Project Description & System Architecture", "5"],
        ["2", "Phase I Database Design", "7"],
        ["2.1", "Identification of Entities and Attributes", "7"],
        ["2.2", "ER Diagram", "10"],
        ["2.3", "Relational Schema", "12"],
        ["2.4", "Normalization", "13"],
        ["3", "Phase II Database Creation and Queries", "15"],
        ["3.1", "Creating Tables Using SQL", "15"],
        ["3.2", "Inserting and Updating Records", "18"],
        ["3.3", "SQL Queries", "20"],
        ["3.4", "Aggregate Functions", "21"],
        ["4", "Phase III Data Querying Join and Views", "22"],
        ["4.1", "Joins", "22"],
        ["4.2", "Subqueries", "25"],
        ["4.3", "Views", "27"],
        ["4.4", "Functions and Procedures", "29"],
        ["5", "Phase IV Transactions and Data Integrity", "30"],
        ["5.1", "COMMIT, ROLLBACK and SAVEPOINT", "30"],
        ["5.2", "Integrity Constraints & Trigger Architecture", "32"],
        ["5.3", "Concurrency Issues & Isolation Levels", "34"],
        ["6", "Phase V Application Implementation & User Interface", "35"],
        ["6.1", "Customer Storefront Interface Walkthrough", "35"],
        ["6.2", "Admin Control Center & Analytics Dashboard", "38"],
        ["6.3", "State Synchronization & Integration Architecture", "41"],
        ["7", "Conclusion", "42"],
        ["8", "References", "43"],
        ["9", "Appendix", "44"],
        ["9.1", "Appendix A: Complete Database DDL Reference", "44"],
        ["9.2", "Appendix B: Stored Procedures & Triggers Catalog", "45"],
        ["9.3", "Appendix C: Automated Verification Test Suite Logs", "46"],
        ["9.4", "Appendix D: Environment Setup & Viva Defense Guide", "47"]
    ]
    add_table_data(doc, headers, data, [0.8, 4.7, 1.0])
    doc.add_page_break()
