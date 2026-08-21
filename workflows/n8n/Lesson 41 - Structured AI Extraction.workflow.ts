import { workflow, node, links } from '@n8n-as-code/transformer';

// <workflow-map>
// Workflow : Lesson 41 - Structured AI Extraction
// Nodes   : 12  |  Connections: 10
//
// NODE INDEX
// ──────────────────────────────────────────────────────────────────
// Property name                    Node type (short)         Flags
// ManualTrigger                      manualTrigger
// InputCustomerMessage               code
// Preprocess                         code
// LlmExtractStructure                code
// ValidateSchema                     code
// DatabaseLookupOrder                code
// IfOrderFoundAuthorized             if
// ExecuteCreateRequest               code
// EscalateManualReview               code
// SuccessRequestCreated              noOp
// EscalationReviewNeeded             noOp
// InvalidSchemaFailed                noOp
//
// ROUTING MAP
// ──────────────────────────────────────────────────────────────────
// ManualTrigger
//    → InputCustomerMessage
//      → Preprocess
//        → LlmExtractStructure
//          → ValidateSchema
//            → DatabaseLookupOrder
//              → IfOrderFoundAuthorized
//                → ExecuteCreateRequest
//                  → SuccessRequestCreated
//               .out(1) → EscalateManualReview
//                  → EscalationReviewNeeded
// </workflow-map>

// =====================================================================
// METADATA DU WORKFLOW
// =====================================================================

@workflow({
    id: 'm235g4x1h7EHXlZj',
    name: 'Lesson 41 - Structured AI Extraction',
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
export class Lesson41StructuredAiExtractionWorkflow {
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
        name: 'Input: Customer Message',
        type: 'n8n-nodes-base.code',
        version: 2,
        position: [464, 304],
    })
    InputCustomerMessage = {
        jsCode: `// Simulate webhook input
return [
  {
    json: {
      message: "Hi, my order 58291 arrived damaged. I'd like a replacement as soon as possible.",
      customerId: 101
    }
  }
];`,
    };

    @node({
        id: 'preprocess',
        name: 'Preprocess',
        type: 'n8n-nodes-base.code',
        version: 2,
        position: [688, 304],
    })
    Preprocess = {
        jsCode: `// Preprocess: normalize the message
return items.map(item => {
  return {
    json: {
      ...item.json,
      messageCleaned: item.json.message.trim().toLowerCase()
    }
  };
});`,
    };

    @node({
        id: 'llm-extraction',
        name: 'LLM: Extract Structure',
        type: 'n8n-nodes-base.code',
        version: 2,
        position: [912, 304],
    })
    LlmExtractStructure = {
        jsCode: `// Simulate LLM extraction
// In production, this would call Claude/OpenAI API
return items.map(item => {
  const message = item.json.message.toLowerCase();
  
  // Simple heuristic extraction (in production: call LLM)
  let intent = 'other';
  let priority = 'medium';
  
  if (message.includes('damaged') || message.includes('broken')) {
    intent = 'replacement';
  } else if (message.includes('refund') || message.includes('money back')) {
    intent = 'refund';
  }
  
  if (message.includes('urgent') || message.includes('asap') || message.includes('soon')) {
    priority = 'high';
  }
  
  // Extract orderId (look for patterns like "order 58291")
  const orderMatch = message.match(/order\\s+(\\d+)/);
  const orderId = orderMatch ? parseInt(orderMatch[1]) : null;
  
  return {
    json: {
      ...item.json,
      aiExtraction: {
        intent: intent,
        orderId: orderId,
        priority: priority
      }
    }
  };
});`,
    };

    @node({
        id: 'schema-validation',
        name: 'Validate Schema',
        type: 'n8n-nodes-base.code',
        version: 2,
        position: [1120, 208],
    })
    ValidateSchema = {
        jsCode: `// Schema validation
return items.filter(item => {
  const extraction = item.json.aiExtraction;
  
  // Check required fields
  if (!extraction.intent) {
    console.log('INVALID: missing intent');
    return false;
  }
  
  if (!extraction.orderId) {
    console.log('INVALID: missing orderId');
    return false;
  }
  
  if (!extraction.priority) {
    console.log('INVALID: missing priority');
    return false;
  }
  
  // Check valid values
  if (!['replacement', 'refund', 'other'].includes(extraction.intent)) {
    console.log('INVALID: intent not in allowed list');
    return false;
  }
  
  if (!['low', 'medium', 'high'].includes(extraction.priority)) {
    console.log('INVALID: priority not in allowed list');
    return false;
  }
  
  // Deterministic rule: orderId must be positive number
  if (typeof extraction.orderId !== 'number' || extraction.orderId <= 0) {
    console.log('INVALID: orderId must be positive number');
    return false;
  }
  
  console.log('VALID: all schema checks passed');
  return true;
});`,
    };

    @node({
        id: 'database-lookup',
        name: 'Database: Lookup Order',
        type: 'n8n-nodes-base.code',
        version: 2,
        position: [1120, 384],
    })
    DatabaseLookupOrder = {
        jsCode: `// Simulate database lookup
// In production: query actual PostgreSQL
return items.map(item => {
  const orderId = item.json.aiExtraction.orderId;
  
  // Mock database
  const mockOrders = {
    58291: { status: 'delivered', customerId: 101, amount: 5000 },
    58290: { status: 'processing', customerId: 102, amount: 3000 },
    99999: { status: 'delivered', customerId: 999, amount: 1500 }
  };
  
  const order = mockOrders[orderId];
  
  return {
    json: {
      ...item.json,
      databaseLookup: {
        orderFound: !!order,
        order: order || null,
        authorized: order && order.customerId === item.json.customerId
      }
    }
  };
});`,
    };

    @node({
        id: 'if-authorized',
        name: 'IF: Order Found & Authorized?',
        type: 'n8n-nodes-base.if',
        version: 2,
        position: [1344, 304],
    })
    IfOrderFoundAuthorized = {
        conditions: {
            options: {
                caseSensitive: true,
                leftValue: '',
                typeValidation: 'strict',
                version: 1,
            },
            conditions: [
                {
                    id: 'order-found',
                    leftValue: '={{ $json.databaseLookup.orderFound }}',
                    rightValue: true,
                    operator: {
                        type: 'boolean',
                        operation: 'equals',
                    },
                },
                {
                    id: 'authorized',
                    leftValue: '={{ $json.databaseLookup.authorized }}',
                    rightValue: true,
                    operator: {
                        type: 'boolean',
                        operation: 'equals',
                    },
                },
            ],
            combinator: 'and',
        },
        options: {},
    };

    @node({
        id: 'process-approved',
        name: 'Execute: Create Request',
        type: 'n8n-nodes-base.code',
        version: 2,
        position: [1568, 160],
    })
    ExecuteCreateRequest = {
        jsCode: `// Process approved request
return items.map(item => {
  return {
    json: {
      ...item.json,
      action: {
        type: item.json.aiExtraction.intent,
        status: 'approved',
        orderId: item.json.aiExtraction.orderId,
        priority: item.json.aiExtraction.priority,
        timestamp: new Date().toISOString()
      }
    }
  };
});`,
    };

    @node({
        id: 'escalate',
        name: 'Escalate: Manual Review',
        type: 'n8n-nodes-base.code',
        version: 2,
        position: [1568, 384],
    })
    EscalateManualReview = {
        jsCode: `// Handle denied/escalation
return items.map(item => {
  let reason = '';
  
  if (!item.json.databaseLookup.orderFound) {
    reason = 'Order not found in database';
  } else if (!item.json.databaseLookup.authorized) {
    reason = 'Customer not authorized for this order';
  }
  
  return {
    json: {
      ...item.json,
      action: {
        type: 'escalate',
        status: 'denied',
        reason: reason,
        timestamp: new Date().toISOString()
      }
    }
  };
});`,
    };

    @node({
        id: 'success-output',
        name: 'Success: Request Created',
        type: 'n8n-nodes-base.noOp',
        version: 1,
        position: [1792, 160],
    })
    SuccessRequestCreated = {};

    @node({
        id: 'escalation-output',
        name: 'Escalation: Review Needed',
        type: 'n8n-nodes-base.noOp',
        version: 1,
        position: [1792, 384],
    })
    EscalationReviewNeeded = {};

    @node({
        id: 'invalid-output',
        name: 'Invalid: Schema Failed',
        type: 'n8n-nodes-base.noOp',
        version: 1,
        position: [1344, 480],
    })
    InvalidSchemaFailed = {};

    // =====================================================================
    // ROUTAGE ET CONNEXIONS
    // =====================================================================

    @links()
    defineRouting() {
        this.ManualTrigger.out(0).to(this.InputCustomerMessage.in(0));
        this.InputCustomerMessage.out(0).to(this.Preprocess.in(0));
        this.Preprocess.out(0).to(this.LlmExtractStructure.in(0));
        this.LlmExtractStructure.out(0).to(this.ValidateSchema.in(0));
        this.ValidateSchema.out(0).to(this.DatabaseLookupOrder.in(0));
        this.DatabaseLookupOrder.out(0).to(this.IfOrderFoundAuthorized.in(0));
        this.IfOrderFoundAuthorized.out(0).to(this.ExecuteCreateRequest.in(0));
        this.IfOrderFoundAuthorized.out(1).to(this.EscalateManualReview.in(0));
        this.ExecuteCreateRequest.out(0).to(this.SuccessRequestCreated.in(0));
        this.EscalateManualReview.out(0).to(this.EscalationReviewNeeded.in(0));
    }
}
