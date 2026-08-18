import { workflow, node, links } from '@n8n-as-code/transformer';

// <workflow-map>
// Workflow : Lesson 11 - Loop Over Items
// Nodes   : 5  |  Connections: 5
//
// NODE INDEX
// ──────────────────────────────────────────────────────────────────
// Property name                    Node type (short)         Flags
// ManualTrigger                      manualTrigger
// Code                               code
// LoopOverItems                      splitInBatches
// EditFields                         set
// EditFields1                        set
//
// ROUTING MAP
// ──────────────────────────────────────────────────────────────────
// ManualTrigger
//    → Code
//      → LoopOverItems
//        → EditFields1
//       .out(1) → EditFields
//          → LoopOverItems (↩ loop)
// </workflow-map>

// =====================================================================
// METADATA DU WORKFLOW
// =====================================================================

@workflow({
    id: 'EjSxHMPxwZcrfwcM',
    name: 'Lesson 11 - Loop Over Items',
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
export class Lesson11LoopOverItemsWorkflow {
    // =====================================================================
    // CONFIGURATION DES NOEUDS
    // =====================================================================

    @node({
        id: 'manual-trigger',
        name: 'Manual Trigger',
        type: 'n8n-nodes-base.manualTrigger',
        version: 1,
        position: [192, 192],
    })
    ManualTrigger = {};

    @node({
        id: 'code-node',
        name: 'Code',
        type: 'n8n-nodes-base.code',
        version: 2,
        position: [416, 192],
    })
    Code = {
        jsCode: `return [
  { json: { name: "Alice", email: "alice@example.com" } },
  { json: { name: "Bob", email: "bob@example.com" } },
  { json: { name: "Charlie", email: "charlie@example.com" } }
];`,
    };

    @node({
        id: 'loop-node',
        name: 'Loop Over Items',
        type: 'n8n-nodes-base.splitInBatches',
        version: 3,
        position: [640, 192],
    })
    LoopOverItems = {
        options: {},
    };

    @node({
        id: 'edit-fields-node',
        name: 'Edit Fields',
        type: 'n8n-nodes-base.set',
        version: 3.4,
        position: [880, 304],
    })
    EditFields = {
        assignments: {
            assignments: [
                {
                    id: 'greeting-field',
                    name: 'greeting',
                    value: '=Hello {{ $json.name }}',
                    type: 'string',
                },
            ],
        },
        options: {},
    };

    @node({
        id: 'b11ab610-8717-45e9-b5d2-6d95771d3733',
        name: 'Edit Fields1',
        type: 'n8n-nodes-base.set',
        version: 3.4,
        position: [1056, 176],
    })
    EditFields1 = {
        options: {},
    };

    // =====================================================================
    // ROUTAGE ET CONNEXIONS
    // =====================================================================

    @links()
    defineRouting() {
        this.ManualTrigger.out(0).to(this.Code.in(0));
        this.Code.out(0).to(this.LoopOverItems.in(0));
        this.LoopOverItems.out(0).to(this.EditFields1.in(0));
        this.LoopOverItems.out(1).to(this.EditFields.in(0));
        this.EditFields.out(0).to(this.LoopOverItems.in(0));
    }
}
