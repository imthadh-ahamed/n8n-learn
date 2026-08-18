import { workflow, node, links } from '@n8n-as-code/transformer';

// <workflow-map>
// Workflow : Lesson 33 - Merge Customer + Order Data
// Nodes   : 7  |  Connections: 7
//
// NODE INDEX
// ──────────────────────────────────────────────────────────────────
// Property name                    Node type (short)         Flags
// ManualTrigger                      manualTrigger
// CreateCustomers                    code
// CreateOrders                       code
// MergeByCustomerid                  merge
// IfTotal5000                        if
// VipCustomer                        noOp
// NormalCustomer                     noOp
//
// ROUTING MAP
// ──────────────────────────────────────────────────────────────────
// ManualTrigger
//    → CreateCustomers
//      → MergeByCustomerid
//        → IfTotal5000
//          → VipCustomer
//         .out(1) → NormalCustomer
//    → CreateOrders
//      → MergeByCustomerid.in(1) (↩ loop)
// </workflow-map>

// =====================================================================
// METADATA DU WORKFLOW
// =====================================================================

@workflow({
    id: 'Q85VF47VsBKj1JxJ',
    name: 'Lesson 33 - Merge Customer + Order Data',
    active: false,
    isArchived: false,
    projectId: 'I1SggWTrmwES72b7',
    settings: {
        executionOrder: 'v1',
        callerPolicy: 'workflowsFromSameOwner',
        availableInMCP: false,
        binaryMode: 'separate',
    },
})
export class Lesson33MergeCustomerOrderDataWorkflow {
    // =====================================================================
    // CONFIGURATION DES NOEUDS
    // =====================================================================

    @node({
        id: 'manual-trigger',
        name: 'Manual Trigger',
        type: 'n8n-nodes-base.manualTrigger',
        version: 1,
        position: [240, 304],
    })
    ManualTrigger = {};

    @node({
        id: 'customers-code',
        name: 'Create Customers',
        type: 'n8n-nodes-base.code',
        version: 2,
        position: [464, 208],
    })
    CreateCustomers = {
        jsCode: `// Create customer items
return [
  { json: { customerId: 101, name: "Alice" } },
  { json: { customerId: 102, name: "Bob" } },
  { json: { customerId: 103, name: "Charlie" } }
];`,
    };

    @node({
        id: 'orders-code',
        name: 'Create Orders',
        type: 'n8n-nodes-base.code',
        version: 2,
        position: [464, 400],
    })
    CreateOrders = {
        jsCode: `// Create order items - NOTE: different order than customers
return [
  { json: { customerId: 102, orderId: 500, total: 3000 } },
  { json: { customerId: 101, orderId: 501, total: 7500 } }
];`,
    };

    @node({
        id: 'merge-node',
        name: 'Merge by customerId',
        type: 'n8n-nodes-base.merge',
        version: 2,
        position: [688, 304],
    })
    MergeByCustomerid = {
        mode: 'combine',
        mergeByFields: {
            values: [
                {
                    field1: 'customerId',
                    field2: 'customerId',
                },
            ],
        },
        options: {},
    };

    @node({
        id: 'if-total',
        name: 'IF - Total >= 5000',
        type: 'n8n-nodes-base.if',
        version: 2,
        position: [912, 304],
    })
    IfTotal5000 = {
        conditions: {
            options: {
                caseSensitive: true,
                leftValue: '',
                typeValidation: 'strict',
                version: 1,
            },
            conditions: [
                {
                    id: 'total-condition',
                    leftValue: '={{ $json.total }}',
                    rightValue: 5000,
                    operator: {
                        type: 'number',
                        operation: 'gte',
                    },
                },
            ],
            combinator: 'and',
        },
        options: {},
    };

    @node({
        id: 'vip-customer',
        name: 'VIP Customer',
        type: 'n8n-nodes-base.noOp',
        version: 1,
        position: [1120, 208],
    })
    VipCustomer = {};

    @node({
        id: 'normal-customer',
        name: 'Normal Customer',
        type: 'n8n-nodes-base.noOp',
        version: 1,
        position: [1120, 400],
    })
    NormalCustomer = {};

    // =====================================================================
    // ROUTAGE ET CONNEXIONS
    // =====================================================================

    @links()
    defineRouting() {
        this.ManualTrigger.out(0).to(this.CreateCustomers.in(0));
        this.ManualTrigger.out(0).to(this.CreateOrders.in(0));
        this.CreateCustomers.out(0).to(this.MergeByCustomerid.in(0));
        this.CreateOrders.out(0).to(this.MergeByCustomerid.in(1));
        this.MergeByCustomerid.out(0).to(this.IfTotal5000.in(0));
        this.IfTotal5000.out(0).to(this.VipCustomer.in(0));
        this.IfTotal5000.out(1).to(this.NormalCustomer.in(0));
    }
}
