/** @odoo-module **/

import { Component } from "@odoo/owl";
import { registry } from "@web/core/registry";
import { standardFieldProps } from "@web/views/fields/standard_field_props";

export class PriorityBadgeField extends Component {
    static template = "sale_order_priority.PriorityBadgeField";
    static props = { ...standardFieldProps };

    get label() {
        const value = this.props.record.data[this.props.name];
        return value ? value[1] : "";
    }
}

export const priorityBadgeField = {
    component: PriorityBadgeField,
    displayName: "Priority Badge",
    supportedTypes: ["many2one"],
};

registry.category("fields").add("priority_badge", priorityBadgeField);
