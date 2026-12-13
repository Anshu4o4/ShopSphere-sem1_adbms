# Verification that all image files are in place
import os

images = [
    '/tmp/word/media/image1.jpeg',
    '/Users/anshuyadav/Documents/adbms_project/screenshots/system_architecture.png',
    '/Users/anshuyadav/Documents/adbms_project/screenshots/er_diagram.png',
    '/Users/anshuyadav/Documents/adbms_project/screenshots/transaction_workflow.png',
    '/Users/anshuyadav/Documents/adbms_project/screenshots/01_customer_home.png',
    '/Users/anshuyadav/Documents/adbms_project/screenshots/02_customer_products.png',
    '/Users/anshuyadav/Documents/adbms_project/screenshots/03_customer_product_details.png',
    '/Users/anshuyadav/Documents/adbms_project/screenshots/04_customer_cart.png',
    '/Users/anshuyadav/Documents/adbms_project/screenshots/05_customer_checkout.png',
    '/Users/anshuyadav/Documents/adbms_project/screenshots/06_customer_orders.png',
    '/Users/anshuyadav/Documents/adbms_project/screenshots/07_customer_order_details.png',
    '/Users/anshuyadav/Documents/adbms_project/screenshots/08_customer_wishlist.png',
    '/Users/anshuyadav/Documents/adbms_project/screenshots/09_customer_profile.png',
    '/Users/anshuyadav/Documents/adbms_project/screenshots/10_customer_login.png',
    '/Users/anshuyadav/Documents/adbms_project/screenshots/11_customer_register.png',
    '/Users/anshuyadav/Documents/adbms_project/screenshots/12_admin_dashboard.png',
    '/Users/anshuyadav/Documents/adbms_project/screenshots/13_admin_products.png',
    '/Users/anshuyadav/Documents/adbms_project/screenshots/14_admin_categories.png',
    '/Users/anshuyadav/Documents/adbms_project/screenshots/15_admin_inventory.png',
    '/Users/anshuyadav/Documents/adbms_project/screenshots/16_admin_orders.png',
    '/Users/anshuyadav/Documents/adbms_project/screenshots/17_admin_customers.png',
    '/Users/anshuyadav/Documents/adbms_project/screenshots/18_admin_payments.png',
    '/Users/anshuyadav/Documents/adbms_project/screenshots/19_admin_reports.png',
]

missing = [img for img in images if not os.path.exists(img)]
print("Total images to embed:", len(images))
print("Missing images:", len(missing))
if missing:
    print("Missing:", missing)
else:
    print("ALL 23 IMAGES ARE READY ON DISK!")
