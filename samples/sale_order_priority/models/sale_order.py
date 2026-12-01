# -*- coding: utf-8 -*-
# Sample file: Odoo model extension, also used by the highlighting test of Odoo Color Theme.
from odoo import api, fields, models


class SaleOrder(models.Model):
    _inherit = 'sale.order'

    priority_id = fields.Many2one(
        'sale.order.priority',
        string="Priority",
        tracking=True,
        default=lambda self: self._default_priority_id(),
    )
    delivery_note = fields.Text(string="Delivery Note", translate=True)
    carrier_partner_id = fields.Many2one('res.partner', string="Carrier", ondelete='set null', index=True)
    cost_margin_percent = fields.Float(compute='_compute_cost_margin_percent', store=True, digits=(16, 2))

    @api.depends('order_line.price_subtotal', 'order_line.product_uom_qty', 'order_line.product_id.standard_price')
    def _compute_cost_margin_percent(self):
        for order in self:
            cost = sum(order.order_line.mapped(lambda line: line.product_id.standard_price * line.product_uom_qty))
            order.cost_margin_percent = (order.amount_untaxed - cost) / cost * 100 if cost else 0.0

    @api.onchange('partner_id')
    def _onchange_partner_id_priority(self):
        if self.partner_id.is_company:
            self.priority_id = self.env.ref('sale_order_priority.priority_urgent', raise_if_not_found=False)

    @api.model
    def _default_priority_id(self):
        return self.env['sale.order.priority'].search([], limit=1)
