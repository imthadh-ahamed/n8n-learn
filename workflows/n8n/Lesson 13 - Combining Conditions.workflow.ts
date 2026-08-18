import { workflow, node, links } from '@n8n-as-code/transformer';

// <workflow-map>
// Workflow : Lesson 13 - Combining Conditions
// Nodes   : 5  |  Connections: 4
//
// NODE INDEX
// ──────────────────────────────────────────────────────────────────
// Property name                    Node type (short)         Flags
// ManualTrigger                      manualTrigger
// Code                               code
// If_                                if
// VipOffer                           noOp
// NotVip                             noOp
//
// ROUTING MAP
// ──────────────────────────────────────────────────────────────────
// ManualTrigger
//    → Code
//      → If_
//        → VipOffer
//       .out(1) → NotVip
// </workflow-map>

// =====================================================================
// METADATA DU WORKFLOW
// =====================================================================

@workflow({
    id: 'hyrZvNRPb0ENuVgb',
    name: 'Lesson 13 - Combining Conditions',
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
export class Lesson13CombiningConditionsWorkflow {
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
        id: 'code-node',
        name: 'Code',
        type: 'n8n-nodes-base.code',
        version: 2,
        position: [464, 304],
    })
    Code = {
        jsCode: `return [
  { json: { name: "Rahul", age: 25, total: 7500 } },
  { json: { name: "Bob", age: 16, total: 7500 } },
  { json: { name: "Priya", age: 17, total: 5000 } }
];`,
    };

    @node({
        id: 'if-node',
        name: 'IF',
        type: 'n8n-nodes-base.if',
        version: 2,
        position: [688, 304],
    })
    If_ = {
        conditions: {
            options: {
                caseSensitive: true,
                leftValue: '',
                typeValidation: 'strict',
                version: 1,
            },
            conditions: [
                {
                    id: 'age-condition',
                    leftValue: '={{ $json.age }}',
                    rightValue: 18,
                    operator: {
                        type: 'number',
                        operation: 'gte',
                    },
                },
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
        id: 'vip-node',
        name: 'VIP Offer',
        type: 'n8n-nodes-base.noOp',
        version: 1,
        position: [912, 224],
    })
    VipOffer = {};

    @node({
        id: 'notvip-node',
        name: 'Not VIP',
        type: 'n8n-nodes-base.noOp',
        version: 1,
        position: [912, 384],
    })
    NotVip = {};

    // =====================================================================
    // ROUTAGE ET CONNEXIONS
    // =====================================================================

    @links()
    defineRouting() {
        this.ManualTrigger.out(0).to(this.Code.in(0));
        this.Code.out(0).to(this.If_.in(0));
        this.If_.out(0).to(this.VipOffer.in(0));
        this.If_.out(1).to(this.NotVip.in(0));
    }
}
