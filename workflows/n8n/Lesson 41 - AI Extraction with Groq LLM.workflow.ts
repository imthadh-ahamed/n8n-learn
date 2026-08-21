import { workflow, node, links } from '@n8n-as-code/transformer';

// <workflow-map>
// Workflow : Lesson 41 - AI Extraction with Groq LLM
// Nodes   : 9  |  Connections: 8
//
// NODE INDEX
// ──────────────────────────────────────────────────────────────────
// Property name                    Node type (short)         Flags
// ManualTrigger                      manualTrigger
// InputCustomerMessages              code
// GroqLlmExtract                     httpRequest
// Parse                              code
// Validate                           code
// CheckAuth                          code
// IfAuthorized                       if
// OApproved                          noOp
// ODenied                            noOp
//
// ROUTING MAP
// ──────────────────────────────────────────────────────────────────
// ManualTrigger
//    → InputCustomerMessages
//      → GroqLlmExtract
//        → Parse
//          → Validate
//            → CheckAuth
//              → IfAuthorized
//                → OApproved
//               .out(1) → ODenied
// </workflow-map>

// =====================================================================
// METADATA DU WORKFLOW
// =====================================================================

@workflow({
    id: 'l4OXmbxJif7GVG3G',
    name: 'Lesson 41 - AI Extraction with Groq LLM',
    active: false,
    isArchived: false,
    projectId: 'I1SggWTrmwES72b7',
    settings: { executionOrder: 'v1', callerPolicy: 'workflowsFromSameOwner', availableInMCP: false },
})
export class Lesson41AiExtractionWithGroqLlmWorkflow {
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
        name: 'Input: Customer Messages',
        type: 'n8n-nodes-base.code',
        version: 2,
        position: [460, 300],
    })
    InputCustomerMessages = {
        jsCode: `return [
  {json: {message: "Hi, my order 58291 arrived damaged. I'd like a replacement as soon as possible.", customerId: 101}},
  {json: {message: "I need a refund for order 58290. It's taking too long.", customerId: 102}}
];`,
    };

    @node({
        id: 'groq-api',
        name: 'Groq LLM: Extract',
        type: 'n8n-nodes-base.httpRequest',
        version: 4.1,
        position: [680, 300],
    })
    GroqLlmExtract = {
        method: 'POST',
        url: 'https://api.groq.com/openai/v1/chat/completions',
        sendHeaders: true,
        headerParameters: {
            parameters: [
                {
                    name: 'Authorization',
                    value: 'Bearer {{ $env.GROQ_API_KEY }}',
                },
                {
                    name: 'Content-Type',
                    value: 'application/json',
                },
            ],
        },
        sendBody: true,
        bodyType: 'raw',
        rawBody:
            '{"model":"mixtral-8x7b-32768","messages":[{"role":"system","content":"Extract intent (replacement/refund/other), orderId (number), priority (high/medium/low). Return JSON only."},{"role":"user","content":"Message: ={{$json.message}}"}],"temperature":0.2,"max_tokens":500}',
        options: {},
    };

    @node({
        id: 'parse',
        name: 'Parse',
        type: 'n8n-nodes-base.code',
        version: 2,
        position: [900, 300],
    })
    Parse = {
        jsCode: `return items.map(item => {
  try {
    const text = item.json.choices[0].message.content;
    const extracted = JSON.parse(text);
    return {
      json: {
        ...item.json,
        aiExtraction: {
          intent: extracted.intent,
          orderId: extracted.orderId,
          priority: extracted.priority
        },
        parseSuccess: true
      }
    };
  } catch (e) {
    return {
      json: {...item.json, aiExtraction: {intent: null, orderId: null, priority: null}, parseSuccess: false}
    };
  }
});`,
    };

    @node({
        id: 'validate',
        name: 'Validate',
        type: 'n8n-nodes-base.code',
        version: 2,
        position: [1120, 300],
    })
    Validate = {
        jsCode: `return items.filter(item => {
  if (!item.json.parseSuccess) return false;
  const e = item.json.aiExtraction;
  return e.intent && ['replacement', 'refund', 'other'].includes(e.intent) && e.orderId > 0 && e.priority && ['low', 'medium', 'high'].includes(e.priority);
});`,
    };

    @node({
        id: 'auth-check',
        name: 'Check Auth',
        type: 'n8n-nodes-base.code',
        version: 2,
        position: [1340, 300],
    })
    CheckAuth = {
        jsCode: `return items.map(item => {
  const orders = {58291: {customerId: 101}, 58290: {customerId: 102}};
  const order = orders[item.json.aiExtraction.orderId];
  return {json: {...item.json, authorized: order && order.customerId === item.json.customerId}};
});`,
    };

    @node({
        id: 'if-auth',
        name: 'IF: Authorized?',
        type: 'n8n-nodes-base.if',
        version: 2,
        position: [1560, 300],
    })
    IfAuthorized = {
        conditions: {
            options: {
                caseSensitive: true,
            },
            conditions: [
                {
                    id: '1',
                    leftValue: '={{$json.authorized}}',
                    rightValue: true,
                    operator: {
                        type: 'boolean',
                        operation: 'equals',
                    },
                },
            ],
            combinator: 'and',
        },
    };

    @node({
        id: 'approved',
        name: '�o. Approved',
        type: 'n8n-nodes-base.noOp',
        version: 1,
        position: [1780, 200],
    })
    OApproved = {};

    @node({
        id: 'denied',
        name: '�O Denied',
        type: 'n8n-nodes-base.noOp',
        version: 1,
        position: [1780, 400],
    })
    ODenied = {};

    // =====================================================================
    // ROUTAGE ET CONNEXIONS
    // =====================================================================

    @links()
    defineRouting() {
        this.ManualTrigger.out(0).to(this.InputCustomerMessages.in(0));
        this.InputCustomerMessages.out(0).to(this.GroqLlmExtract.in(0));
        this.GroqLlmExtract.out(0).to(this.Parse.in(0));
        this.Parse.out(0).to(this.Validate.in(0));
        this.Validate.out(0).to(this.CheckAuth.in(0));
        this.CheckAuth.out(0).to(this.IfAuthorized.in(0));
        this.IfAuthorized.out(0).to(this.OApproved.in(0));
        this.IfAuthorized.out(1).to(this.ODenied.in(0));
    }
}
