from odoo import fields, models


class SaleOrderPriority(models.Model):
    _name = 'sale.order.priority'
    _description = "Sales Order Priority"
    _order = 'sequence, id'

    name = fields.Char(required=True, translate=True)
    sequence = fields.Integer(default=10)
    color = fields.Integer()
    active = fields.Boolean(default=True)
