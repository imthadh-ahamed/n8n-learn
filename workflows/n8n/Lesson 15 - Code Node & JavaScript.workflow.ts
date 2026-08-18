import { workflow, node, links } from '@n8n-as-code/transformer';

// <workflow-map>
// Workflow : Lesson 15 - Code Node & JavaScript
// Nodes   : 3  |  Connections: 2
//
// NODE INDEX
// ──────────────────────────────────────────────────────────────────
// Property name                    Node type (short)         Flags
// ManualTrigger                      manualTrigger
// InputData                          code
// TransformWithCode                  code
//
// ROUTING MAP
// ──────────────────────────────────────────────────────────────────
// ManualTrigger
//    → InputData
//      → TransformWithCode
// </workflow-map>

// =====================================================================
// METADATA DU WORKFLOW
// =====================================================================

@workflow({
    id: 'xpWtouks8EfSrqW3',
    name: 'Lesson 15 - Code Node & JavaScript',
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
export class Lesson15CodeNodeJavascriptWorkflow {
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
        id: 'input-code',
        name: 'Input Data',
        type: 'n8n-nodes-base.code',
        version: 2,
        position: [464, 304],
    })
    InputData = {
        jsCode: `return [
  { json: { firstName: "Rahul", lastName: "Sharma", age: 25 } },
  { json: { firstName: "Priya", lastName: "Patel", age: 22 } },
  { json: { firstName: "Bob", lastName: "Jones", age: 16 } }
];`,
    };

    @node({
        id: 'transform-code',
        name: 'Transform with Code',
        type: 'n8n-nodes-base.code',
        version: 2,
        position: [688, 304],
    })
    TransformWithCode = {
        jsCode: `return items.filter(item =>
  item.json.age >= 18 && item.json.total >= 5000
);`,
    };

    // =====================================================================
    // ROUTAGE ET CONNEXIONS
    // =====================================================================

    @links()
    defineRouting() {
        this.ManualTrigger.out(0).to(this.InputData.in(0));
        this.InputData.out(0).to(this.TransformWithCode.in(0));
    }
}
