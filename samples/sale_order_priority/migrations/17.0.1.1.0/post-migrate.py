def migrate(cr, version):
    """1.1: priorities gained a sequence; keep "Urgent" after the other existing priorities."""
    if not version:
        return
    cr.execute("""
        UPDATE sale_order_priority
           SET sequence = 20
         WHERE id IN (SELECT res_id
                        FROM ir_model_data
                       WHERE module = 'sale_order_priority'
                         AND name = 'priority_urgent')
    """)
