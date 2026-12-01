from odoo import fields, models


class SaleOrderPriority(models.Model):
    _name = 'sale.order.priority'
    _description = "Sales Order Priority"
    _order = 'sequence, id'

    name = fields.Char(required=True, translate=True)
    sequence = fields.Integer(default=10)
    color = fields.Integer(default=lambda self: self._get_default_color())
    active = fields.Boolean(default=True)

    @classmethod
    def _get_default_color(cls):
        """Kanban color index of new priorities (10 is green)."""
        return 10
