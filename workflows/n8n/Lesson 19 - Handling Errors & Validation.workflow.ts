import { workflow, node, links } from '@n8n-as-code/transformer';

// <workflow-map>
// Workflow : Lesson 19 - Handling Errors & Validation
// Nodes   : 4  |  Connections: 3
//
// NODE INDEX
// ──────────────────────────────────────────────────────────────────
// Property name                    Node type (short)         Flags
// ManualTrigger                      manualTrigger
// InputData                          code
// ValidateEmails                     code
// ValidCustomers                     noOp
//
// ROUTING MAP
// ──────────────────────────────────────────────────────────────────
// ManualTrigger
//    → InputData
//      → ValidateEmails
//        → ValidCustomers
// </workflow-map>

// =====================================================================
// METADATA DU WORKFLOW
// =====================================================================

@workflow({
    id: 'ju8Sqsyp4oTjQBPF',
    name: 'Lesson 19 - Handling Errors & Validation',
    active: false,
    isArchived: false,
    projectId: 'I1SggWTrmwES72b7',
    settings: { executionOrder: 'v1', callerPolicy: 'workflowsFromSameOwner', availableInMCP: false },
})
export class Lesson19HandlingErrorsValidationWorkflow {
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
        id: 'input-data',
        name: 'Input Data',
        type: 'n8n-nodes-base.code',
        version: 2,
        position: [460, 300],
    })
    InputData = {
        jsCode: `return [
  { json: { name: "Rahul", email: "rahul@example.com" } },
  { json: { name: "Priya", email: "" } },
  { json: { name: "Bob", email: "bob@example.com" } },
  { json: { name: "Charlie" } }
];`,
    };

    @node({
        id: 'validate-email',
        name: 'Validate Emails',
        type: 'n8n-nodes-base.code',
        version: 2,
        position: [680, 300],
    })
    ValidateEmails = {
        jsCode: `// Validate email: must exist and contain @
return items.filter(item => {
  const email = item.json.email;
  return email && email.trim() !== "" && email.includes("@");
});`,
    };

    @node({
        id: 'valid-customers',
        name: 'Valid Customers',
        type: 'n8n-nodes-base.noOp',
        version: 1,
        position: [900, 300],
    })
    ValidCustomers = {};

    // =====================================================================
    // ROUTAGE ET CONNEXIONS
    // =====================================================================

    @links()
    defineRouting() {
        this.ManualTrigger.out(0).to(this.InputData.in(0));
        this.InputData.out(0).to(this.ValidateEmails.in(0));
        this.ValidateEmails.out(0).to(this.ValidCustomers.in(0));
    }
}
