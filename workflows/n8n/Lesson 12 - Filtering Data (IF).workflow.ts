import { workflow, node, links } from '@n8n-as-code/transformer';

// <workflow-map>
// Workflow : Lesson 12 - Filtering Data (IF)
// Nodes   : 5  |  Connections: 4
//
// NODE INDEX
// ──────────────────────────────────────────────────────────────────
// Property name                    Node type (short)         Flags
// ManualTrigger                      manualTrigger
// Code                               code
// If_                                if
// Adult18                            noOp
// Minor18                            noOp
//
// ROUTING MAP
// ──────────────────────────────────────────────────────────────────
// ManualTrigger
//    → Code
//      → If_
//        → Adult18
//       .out(1) → Minor18
// </workflow-map>

// =====================================================================
// METADATA DU WORKFLOW
// =====================================================================

@workflow({
    id: 'BoIk5hRHXSBPfLlQ',
    name: 'Lesson 12 - Filtering Data (IF)',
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
export class Lesson12FilteringDataIfWorkflow {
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
  { json: { name: "Alice", age: 25 } },
  { json: { name: "Bob", age: 16 } },
  { json: { name: "Charlie", age: 32 } }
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
                        operation: 'gt',
                    },
                },
            ],
            combinator: 'and',
        },
        options: {},
    };

    @node({
        id: 'adult-node',
        name: 'Adult (18+)',
        type: 'n8n-nodes-base.noOp',
        version: 1,
        position: [912, 224],
    })
    Adult18 = {};

    @node({
        id: 'minor-node',
        name: 'Minor (<18)',
        type: 'n8n-nodes-base.noOp',
        version: 1,
        position: [912, 384],
    })
    Minor18 = {};

    // =====================================================================
    // ROUTAGE ET CONNEXIONS
    // =====================================================================

    @links()
    defineRouting() {
        this.ManualTrigger.out(0).to(this.Code.in(0));
        this.Code.out(0).to(this.If_.in(0));
        this.If_.out(0).to(this.Adult18.in(0));
        this.If_.out(1).to(this.Minor18.in(0));
    }
}
