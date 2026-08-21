import { workflow, node, links } from '@n8n-as-code/transformer';

// <workflow-map>
// Workflow : My workflow 2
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
    id: 'q4mDyMCUTozLzPrO',
    name: 'My workflow 2',
    active: false,
    isArchived: false,
    projectId: 'I1SggWTrmwES72b7',
    settings: { executionOrder: 'v1', binaryMode: 'separate' },
})
export class MyWorkflow2Workflow {
    // =====================================================================
    // CONFIGURATION DES NOEUDS
    // =====================================================================

    @node({
        id: 'f7202825-31f6-43ad-bdbe-5b3d27322ad3',
        name: 'Manual Trigger',
        type: 'n8n-nodes-base.manualTrigger',
        version: 1,
        position: [-1248, 272],
    })
    ManualTrigger = {};

    @node({
        id: '143f4bca-8315-4b5b-914b-420237ebd364',
        name: 'Input: Customer Messages',
        type: 'n8n-nodes-base.code',
        version: 2,
        position: [-1024, 272],
    })
    InputCustomerMessages = {
        jsCode: `return [
  {json: {message: "Hi, my order 58291 arrived damaged. I'd like a replacement as soon as possible.", customerId: 101}},
  {json: {message: "I need a refund for order 58290. It's taking too long.", customerId: 102}}
];`,
    };

    @node({
        id: '72795c18-82ab-4e50-966c-48f9098aedd4',
        name: 'Groq LLM: Extract',
        type: 'n8n-nodes-base.httpRequest',
        version: 4.1,
        position: [-800, 272],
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
        bodyParameters: {
            parameters: [
                {
                    name: 'model',
                    value: 'mixtral-8x7b-32768',
                },
                {
                    name: 'temperature',
                    value: '0.2',
                },
                {
                    name: 'max_tokens',
                    value: '500',
                },
                {},
            ],
        },
        options: {},
    };

    @node({
        id: '6c24ff79-15de-41a0-a09a-ed6a1f7253db',
        name: 'Parse',
        type: 'n8n-nodes-base.code',
        version: 2,
        position: [-576, 272],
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
        id: '0441338b-aa50-4655-bec1-cada63271377',
        name: 'Validate',
        type: 'n8n-nodes-base.code',
        version: 2,
        position: [-368, 272],
    })
    Validate = {
        jsCode: `return items.filter(item => {
  if (!item.json.parseSuccess) return false;
  const e = item.json.aiExtraction;
  return e.intent && ['replacement', 'refund', 'other'].includes(e.intent) && e.orderId > 0 && e.priority && ['low', 'medium', 'high'].includes(e.priority);
});`,
    };

    @node({
        id: 'b321328f-4208-4f11-b9c9-3d0b4a024588',
        name: 'Check Auth',
        type: 'n8n-nodes-base.code',
        version: 2,
        position: [-144, 272],
    })
    CheckAuth = {
        jsCode: `return items.map(item => {
  const orders = {58291: {customerId: 101}, 58290: {customerId: 102}};
  const order = orders[item.json.aiExtraction.orderId];
  return {json: {...item.json, authorized: order && order.customerId === item.json.customerId}};
});`,
    };

    @node({
        id: 'dc9a8625-89d1-426e-a330-e42543522464',
        name: 'IF: Authorized?',
        type: 'n8n-nodes-base.if',
        version: 2,
        position: [80, 272],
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
        options: {},
    };

    @node({
        id: '26e5bd30-92f4-4a4d-995a-7d91cccaa3c1',
        name: '�o. Approved',
        type: 'n8n-nodes-base.noOp',
        version: 1,
        position: [304, 176],
    })
    OApproved = {};

    @node({
        id: 'f6f87090-9e1c-49c4-8f75-c19da178f568',
        name: '�O Denied',
        type: 'n8n-nodes-base.noOp',
        version: 1,
        position: [304, 368],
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
