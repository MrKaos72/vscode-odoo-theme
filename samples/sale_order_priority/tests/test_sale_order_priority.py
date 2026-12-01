from odoo.tests import TransactionCase, tagged


@tagged('post_install', '-at_install')
class TestSaleOrderPriority(TransactionCase):

    @classmethod
    def setUpClass(cls):
        super().setUpClass()
        cls.partner = cls.env['res.partner'].create({'name': "Priority Customer"})
        cls.orders = cls.env['sale.order'].create([
            {'partner_id': cls.partner.id},
            {'partner_id': cls.partner.id},
        ])
        cls.urgent = cls.env.ref('sale_order_priority.priority_urgent')

    def test_wizard_sets_priority_on_selected_orders(self):
        wizard = self.env['sale.order.priority.wizard'].with_context(
            active_model='sale.order', active_ids=self.orders.ids,
        ).create({'priority_id': self.urgent.id})
        wizard.action_apply()
        self.assertEqual(self.orders.priority_id, self.urgent)
