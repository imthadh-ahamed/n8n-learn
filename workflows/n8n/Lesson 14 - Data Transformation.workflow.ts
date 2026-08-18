import { workflow, node, links } from '@n8n-as-code/transformer';

// <workflow-map>
// Workflow : Lesson 14 - Data Transformation
// Nodes   : 3  |  Connections: 2
//
// NODE INDEX
// ──────────────────────────────────────────────────────────────────
// Property name                    Node type (short)         Flags
// ManualTrigger                      manualTrigger
// Code                               code
// EditFields                         set
//
// ROUTING MAP
// ──────────────────────────────────────────────────────────────────
// ManualTrigger
//    → Code
//      → EditFields
// </workflow-map>

// =====================================================================
// METADATA DU WORKFLOW
// =====================================================================

@workflow({
    id: 'hlmfzI0GYcJEpdRf',
    name: 'Lesson 14 - Data Transformation',
    active: false,
    isArchived: false,
    projectId: 'I1SggWTrmwES72b7',
    settings: { executionOrder: 'v1', callerPolicy: 'workflowsFromSameOwner', availableInMCP: false },
})
export class Lesson14DataTransformationWorkflow {
    // =====================================================================
    // CONFIGURATION DES NOEUDS
    // =====================================================================

    @node({
        id: 'manual-trigger',
        name: 'Manual Trigger',
        type: 'n8n-nodes-base.manualTrigger',
        version: 1,
        position: [240, 300],
    })
    ManualTrigger = {};

    @node({
        id: 'code-node',
        name: 'Code',
        type: 'n8n-nodes-base.code',
        version: 2,
        position: [460, 300],
    })
    Code = {
        jsCode: `return [
  { json: { firstName: "Rahul", lastName: "Sharma", price: 500, quantity: 3 } }
];`,
    };

    @node({
        id: 'edit-fields-node',
        name: 'Edit Fields',
        type: 'n8n-nodes-base.set',
        version: 3.4,
        position: [680, 300],
    })
    EditFields = {
        mode: 'manual',
        duplicateItem: false,
        assignments: {
            assignments: [
                {
                    id: 'fullname-field',
                    name: 'fullName',
                    value: '={{ $json.firstName }} {{ $json.lastName }}',
                    type: 'string',
                },
                {
                    id: 'total-field',
                    name: 'total',
                    value: '={{ $json.price * $json.quantity }}',
                    type: 'number',
                },
                {
                    id: 'greeting-field',
                    name: 'greeting',
                    value: '=Hello {{ $json.firstName }}',
                    type: 'string',
                },
            ],
        },
        options: {},
    };

    // =====================================================================
    // ROUTAGE ET CONNEXIONS
    // =====================================================================

    @links()
    defineRouting() {
        this.ManualTrigger.out(0).to(this.Code.in(0));
        this.Code.out(0).to(this.EditFields.in(0));
    }
}
