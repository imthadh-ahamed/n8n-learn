import { workflow, node, links } from '@n8n-as-code/transformer';

// <workflow-map>
// Workflow : Lesson 18 - Arrays & Aggregating Data
// Nodes   : 3  |  Connections: 2
//
// NODE INDEX
// ──────────────────────────────────────────────────────────────────
// Property name                    Node type (short)         Flags
// ManualTrigger                      manualTrigger
// InputData                          code
// AggregateData                      code
//
// ROUTING MAP
// ──────────────────────────────────────────────────────────────────
// ManualTrigger
//    → InputData
//      → AggregateData
// </workflow-map>

// =====================================================================
// METADATA DU WORKFLOW
// =====================================================================

@workflow({
    id: '18PY81vtFe057GTH',
    name: 'Lesson 18 - Arrays & Aggregating Data',
    active: false,
    isArchived: false,
    projectId: 'I1SggWTrmwES72b7',
    settings: { executionOrder: 'v1', callerPolicy: 'workflowsFromSameOwner', availableInMCP: false },
})
export class Lesson18ArraysAggregatingDataWorkflow {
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
  { json: { name: "Alice", total: 1000 } },
  { json: { name: "Bob", total: 2500 } },
  { json: { name: "Charlie", total: 1500 } },
  { json: { name: "David", total: 5000 } }
];`,
    };

    @node({
        id: 'aggregate-code',
        name: 'Aggregate Data',
        type: 'n8n-nodes-base.code',
        version: 2,
        position: [680, 300],
    })
    AggregateData = {
        jsCode: `// Calculate total using reduce()
const totalSales = items.reduce(
  (sum, item) => sum + item.json.total,
  0
);

// Calculate average
const averageSale = totalSales / items.length;

// Return one summary item
return [
  {
    json: {
      customerCount: items.length,
      totalSales: totalSales,
      averageSale: averageSale,
      details: {
        minSale: Math.min(...items.map(i => i.json.total)),
        maxSale: Math.max(...items.map(i => i.json.total))
      }
    }
  }
];`,
    };

    // =====================================================================
    // ROUTAGE ET CONNEXIONS
    // =====================================================================

    @links()
    defineRouting() {
        this.ManualTrigger.out(0).to(this.InputData.in(0));
        this.InputData.out(0).to(this.AggregateData.in(0));
    }
}
