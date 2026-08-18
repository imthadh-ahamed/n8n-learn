import { workflow, node, links } from '@n8n-as-code/transformer';

// <workflow-map>
// Workflow : My workflow
// Nodes   : 5  |  Connections: 5
//
// NODE INDEX
// ──────────────────────────────────────────────────────────────────
// Property name                    Node type (short)         Flags
// WhenClickingExecuteWorkflow        manualTrigger
// LoopOverItems                      splitInBatches
// EditFields                         set
// CodeInJavascript                   code
// EditFields1                        set
//
// ROUTING MAP
// ──────────────────────────────────────────────────────────────────
// WhenClickingExecuteWorkflow
//    → CodeInJavascript
//      → LoopOverItems
//        → EditFields
//       .out(1) → EditFields1
//          → LoopOverItems (↩ loop)
// </workflow-map>

// =====================================================================
// METADATA DU WORKFLOW
// =====================================================================

@workflow({
    id: 'YerHZ66QDsteLClv',
    name: 'My workflow',
    active: false,
    isArchived: false,
    projectId: 'I1SggWTrmwES72b7',
    settings: { executionOrder: 'v1', binaryMode: 'separate' },
})
export class MyWorkflow {
    // =====================================================================
    // CONFIGURATION DES NOEUDS
    // =====================================================================

    @node({
        id: 'e1647772-ce4f-4883-b7f9-1e3cce1f5960',
        name: 'When clicking ‘Execute workflow’',
        type: 'n8n-nodes-base.manualTrigger',
        version: 1,
        position: [-1040, -64],
    })
    WhenClickingExecuteWorkflow = {};

    @node({
        id: '1820784f-baba-43d7-a1b0-9a937f745624',
        name: 'Loop Over Items',
        type: 'n8n-nodes-base.splitInBatches',
        version: 3,
        position: [-624, -64],
    })
    LoopOverItems = {
        options: {
            reset: false,
        },
    };

    @node({
        id: '5606d2cd-9709-476e-a6cc-513f456fbb96',
        name: 'Edit Fields',
        type: 'n8n-nodes-base.set',
        version: 3.4,
        position: [-288, -80],
    })
    EditFields = {
        options: {},
    };

    @node({
        id: '01a88fcf-17cc-46a1-b218-b89605f4b2ce',
        name: 'Code in JavaScript',
        type: 'n8n-nodes-base.code',
        version: 2,
        position: [-832, -64],
    })
    CodeInJavascript = {
        jsCode: `return [
  {
    name: "Alice",
    email: "alice@example.com"
  },
  {
    name: "Bob",
    email: "bob@example.com"
  },
  {
    name: "Charlie",
    email: "charlie@example.com"
  }
];`,
    };

    @node({
        id: '8248847a-6cb8-4b92-81b7-5fca16d5177f',
        name: 'Edit Fields1',
        type: 'n8n-nodes-base.set',
        version: 3.4,
        position: [-416, 144],
    })
    EditFields1 = {
        assignments: {
            assignments: [
                {
                    id: '673f5826-a120-45a5-adaa-34c21d214339',
                    name: 'greeting',
                    value: '=Hello {{ $json.name }}',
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
        this.WhenClickingExecuteWorkflow.out(0).to(this.CodeInJavascript.in(0));
        this.LoopOverItems.out(0).to(this.EditFields.in(0));
        this.LoopOverItems.out(1).to(this.EditFields1.in(0));
        this.CodeInJavascript.out(0).to(this.LoopOverItems.in(0));
        this.EditFields1.out(0).to(this.LoopOverItems.in(0));
    }
}
