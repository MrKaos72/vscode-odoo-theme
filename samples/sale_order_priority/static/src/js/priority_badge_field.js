/** @odoo-module **/
// Sample file: Owl field widget, also used by the highlighting test of Odoo Color Theme.
import { Component, onWillStart, useState } from "@odoo/owl";
import { registry } from "@web/core/registry";
import { useService } from "@web/core/utils/hooks";
import { standardFieldProps } from "@web/views/fields/standard_field_props";

const LABEL_MAX_LENGTH = 12;

export class PriorityBadgeField extends Component {
    static template = "sale_order_priority.PriorityBadgeField";
    static props = { ...standardFieldProps };

    setup() {
        this.orm = useService("orm");
        this.state = useState({ priorities: [] });
        onWillStart(async () => {
            this.state.priorities = await this.orm.searchRead("sale.order.priority", [], ["display_name"]);
        });
    }

    get label() {
        const value = this.props.record.data[this.props.name];
        const name = value ? value[1] : "";
        return name.length > LABEL_MAX_LENGTH ? `${name.slice(0, LABEL_MAX_LENGTH)}…` : name;
    }

    async cycle() {
        if (this.props.readonly || !this.state.priorities.length) {
            return;
        }
        const current = this.props.record.data[this.props.name];
        const index = this.state.priorities.findIndex((p) => current && p.id === current[0]);
        const next = this.state.priorities[(index + 1) % this.state.priorities.length];
        await this.props.record.update({ [this.props.name]: [next.id, next.display_name] });
    }
}

export const priorityBadgeField = {
    component: PriorityBadgeField,
    displayName: "Priority Badge",
    supportedTypes: ["many2one"],
};

registry.category("fields").add("priority_badge", priorityBadgeField);
