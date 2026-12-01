from odoo import fields, models


class SaleOrder(models.Model):
    _inherit = 'sale.order'

    priority_id = fields.Many2one('sale.order.priority', string="Priority", tracking=True)
