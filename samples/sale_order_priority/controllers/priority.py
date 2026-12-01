from odoo import http
from odoo.http import request


class SaleOrderPriorityController(http.Controller):

    @http.route('/sale_order_priority/priorities', type='json', auth='user')
    def priorities(self):
        """Return the active priorities, for the backend widget."""
        return request.env['sale.order.priority'].search_read([], ['name', 'color'])
