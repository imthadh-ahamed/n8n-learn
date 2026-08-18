import { workflow, node, links } from '@n8n-as-code/transformer';

// <workflow-map>
// Workflow : Lesson 17 - Sorting & Finding Data
// Nodes   : 3  |  Connections: 2
//
// NODE INDEX
// ──────────────────────────────────────────────────────────────────
// Property name                    Node type (short)         Flags
// ManualTrigger                      manualTrigger
// InputData                          code
// SortFilterDemo                     code
//
// ROUTING MAP
// ──────────────────────────────────────────────────────────────────
// ManualTrigger
//    → InputData
//      → SortFilterDemo
// </workflow-map>

// =====================================================================
// METADATA DU WORKFLOW
// =====================================================================

@workflow({
    id: '08tRLO4So07y8ONB',
    name: 'Lesson 17 - Sorting & Finding Data',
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
export class Lesson17SortingFindingDataWorkflow {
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
        id: 'input-data',
        name: 'Input Data',
        type: 'n8n-nodes-base.code',
        version: 2,
        position: [464, 304],
    })
    InputData = {
        jsCode: `return [
  { json: { name: "Alice", total: 5000 } },
  { json: { name: "Bob", total: 9000 } },
  { json: { name: "Charlie", total: 2500 } },
  { json: { name: "David", total: 7000 } }
];`,
    };

    @node({
        id: 'transform-code',
        name: 'Sort & Filter Demo',
        type: 'n8n-nodes-base.code',
        version: 2,
        position: [688, 304],
    })
    SortFilterDemo = {
        jsCode: `// Sort by total lowest to highest
const lowestToHighest = items.sort((a, b) => a.json.total - b.json.total);

// Sort by total highest to lowest
const highestToLowest = items.sort((a, b) => b.json.total - a.json.total);

// Find Charlie
const charlie = items.find(item => item.json.name === "Charlie");

// Filter for total >= 5000 and sort highest to lowest
const filtered = items
  .filter(item => item.json.total >= 5000)
  .sort((a, b) => b.json.total - a.json.total);

// Return different results for demonstration
return filtered.map(item => ({
  ...item,
  json: {
    ...item.json,
    filtered: true,
    sortedHighToLow: true
  }
}));`,
    };

    // =====================================================================
    // ROUTAGE ET CONNEXIONS
    // =====================================================================

    @links()
    defineRouting() {
        this.ManualTrigger.out(0).to(this.InputData.in(0));
        this.InputData.out(0).to(this.SortFilterDemo.in(0));
    }
}
