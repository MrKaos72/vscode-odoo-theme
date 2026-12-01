from odoo import api, fields, models


class SaleOrderPriorityWizard(models.TransientModel):
    _name = 'sale.order.priority.wizard'
    _description = "Set the priority of several sales orders"

    order_ids = fields.Many2many('sale.order', string="Orders")
    priority_id = fields.Many2one('sale.order.priority', string="Priority", required=True)

    @api.model
    def default_get(self, fields_list):
        res = super().default_get(fields_list)
        if 'order_ids' in fields_list and self.env.context.get('active_model') == 'sale.order':
            res['order_ids'] = [fields.Command.set(self.env.context.get('active_ids', []))]
        return res

    def action_apply(self):
        self.ensure_one()
        self.order_ids.priority_id = self.priority_id
        return {'type': 'ir.actions.act_window_close'}
