# Sample addon to preview Odoo Icon Theme in a real addon layout.
{
    'name': "Sale Order Priority",
    'version': '17.0.1.1.0',
    'summary': "Tag sales orders with a priority",
    'category': 'Sales/Sales',
    'depends': ['sale'],
    'data': [
        'security/ir.model.access.csv',
        'data/sale_order_priority_data.xml',
        'views/sale_order_priority_views.xml',
        'views/sale_order_views.xml',
        'wizard/sale_order_priority_wizard_views.xml',
        'report/sale_order_reports.xml',
        'report/sale_order_templates.xml',
    ],
    'demo': [
        'demo/sale_order_priority_demo.xml',
    ],
    'assets': {
        'web.assets_backend': [
            'sale_order_priority/static/src/**/*',
        ],
    },
    'license': 'LGPL-3',
}
