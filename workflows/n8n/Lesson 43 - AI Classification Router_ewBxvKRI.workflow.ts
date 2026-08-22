import { workflow, node, links } from '@n8n-as-code/transformer';

// <workflow-map>
// Workflow : Lesson 43 - AI Classification Router
// Nodes   : 12  |  Connections: 11
//
// NODE INDEX
// ──────────────────────────────────────────────────────────────────
// Property name                    Node type (short)         Flags
// ManualTrigger                      manualTrigger
// InputSupportMessages               code
// LlmClassify                        httpRequest
// Parse                              code
// Validate                           code
// Valid                              if
// RouteCategory                      switch
// BillingHandler                     noOp
// TechnicalHandler                   noOp
// SalesHandler                       noOp
// GeneralHandler                     noOp
// SEscalateInvalid                   noOp
//
// ROUTING MAP
// ──────────────────────────────────────────────────────────────────
// ManualTrigger
//    → InputSupportMessages
//      → LlmClassify
//        → Parse
//          → Validate
//            → Valid
//              → RouteCategory
//                → BillingHandler
//               .out(1) → TechnicalHandler
//               .out(2) → SalesHandler
//               .out(3) → GeneralHandler
//             .out(1) → SEscalateInvalid
// </workflow-map>

// =====================================================================
// METADATA DU WORKFLOW
// =====================================================================

@workflow({
    id: 'ewBxvKRIgR7YMlcm',
    name: 'Lesson 43 - AI Classification Router',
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
export class Lesson43AiClassificationRouterWorkflow {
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
        id: 'input-messages',
        name: 'Input: Support Messages',
        type: 'n8n-nodes-base.code',
        version: 2,
        position: [464, 304],
    })
    InputSupportMessages = {
        jsCode: `return [
  {json: {customerId: 101, message: "I was charged twice for my subscription this month."}},
  {json: {customerId: 102, message: "The mobile app crashes whenever I try to upload a document."}},
  {json: {customerId: 103, message: "I'd like to know whether you offer an enterprise plan for 500 employees."}},
  {json: {customerId: 104, message: "How do I change the name displayed on my profile?"}}
];`,
    };

    @node({
        id: 'llm-classify',
        name: 'LLM: Classify',
        type: 'n8n-nodes-base.httpRequest',
        version: 4.1,
        position: [688, 304],
    })
    LlmClassify = {
        method: 'POST',
        url: 'https://api.groq.com/openai/v1/chat/completions',
        sendHeaders: true,
        headerParameters: {
            parameters: [
                {
                    name: 'Authorization',
                    value: '=Bearer {{$env.GROQ_API_KEY}}',
                },
                {
                    name: 'Content-Type',
                    value: 'application/json',
                },
            ],
        },
        sendBody: true,
        specifyBody: 'json',
        jsonBody: `={
  "model": "openai/gpt-oss-20b",
  "messages": [
    {
      "role": "system",
      "content": "Classify the customer support message into exactly one category. Return ONLY a valid JSON object. The JSON must contain exactly one field named category. The category must be one of: Billing, Technical, Sales, General."
    },
    {
      "role": "user",
      "content": "{{$json.message}}"
    }
  ],
  "temperature": 0,
  "max_completion_tokens": 300,
  "response_format": {
    "type": "json_object"
  }
}`,
        options: {},
    };

    @node({
        id: 'parse',
        name: 'Parse',
        type: 'n8n-nodes-base.code',
        version: 2,
        position: [912, 304],
    })
    Parse = {
        jsCode: `return items.map(item => {
  try {
    const text = item.json.choices[0].message.content;
    const extracted = JSON.parse(text);
    return {
      json: {
        ...item.json,
        classification: {
          category: extracted.category || null
        },
        parseSuccess: true
      }
    };
  } catch (e) {
    return {
      json: {
        ...item.json,
        classification: {category: null},
        parseSuccess: false,
        parseError: e.message
      }
    };
  }
});`,
    };

    @node({
        id: 'validate',
        name: 'Validate',
        type: 'n8n-nodes-base.code',
        version: 2,
        position: [1120, 304],
    })
    Validate = {
        jsCode: `return items.map(item => {
  const category = item.json.classification.category;
  const allowed = ['Billing', 'Technical', 'Sales', 'General'];
  const valid = item.json.parseSuccess && category && allowed.includes(category);
  return {json: {...item.json, validCategory: valid}};
});`,
    };

    @node({
        id: 'if-valid',
        name: 'Valid?',
        type: 'n8n-nodes-base.if',
        version: 2,
        position: [1344, 304],
    })
    Valid = {
        conditions: {
            options: {},
            conditions: [
                {
                    id: '1',
                    leftValue: '={{$json.validCategory}}',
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
        id: 'switch-category',
        name: 'Route: Category',
        type: 'n8n-nodes-base.switch',
        version: 3,
        position: [1568, 304],
    })
    RouteCategory = {
        rules: {
            values: [
                {
                    conditions: {
                        options: {
                            caseSensitive: true,
                            leftValue: '',
                            typeValidation: 'strict',
                        },
                        conditions: [
                            {
                                leftValue: '={{$json.classification.category}}',
                                rightValue: 'Billing',
                                operator: {
                                    type: 'string',
                                    operation: 'equals',
                                },
                            },
                        ],
                        combinator: 'and',
                    },
                },
                {
                    conditions: {
                        options: {
                            caseSensitive: true,
                            leftValue: '',
                            typeValidation: 'strict',
                        },
                        conditions: [
                            {
                                leftValue: '={{$json.classification.category}}',
                                rightValue: 'Technical',
                                operator: {
                                    type: 'string',
                                    operation: 'equals',
                                },
                            },
                        ],
                        combinator: 'and',
                    },
                },
                {
                    conditions: {
                        options: {
                            caseSensitive: true,
                            leftValue: '',
                            typeValidation: 'strict',
                        },
                        conditions: [
                            {
                                leftValue: '={{$json.classification.category}}',
                                rightValue: 'Sales',
                                operator: {
                                    type: 'string',
                                    operation: 'equals',
                                },
                            },
                        ],
                        combinator: 'and',
                    },
                },
                {
                    conditions: {
                        options: {
                            caseSensitive: true,
                            leftValue: '',
                            typeValidation: 'strict',
                        },
                        conditions: [
                            {
                                leftValue: '={{$json.classification.category}}',
                                rightValue: 'General',
                                operator: {
                                    type: 'string',
                                    operation: 'equals',
                                },
                            },
                        ],
                        combinator: 'and',
                    },
                },
            ],
        },
        options: {
            fallbackOutput: 'none',
            allMatchingOutputs: false,
        },
    };

    @node({
        id: 'handler-billing',
        name: "�?' Billing Handler",
        type: 'n8n-nodes-base.noOp',
        version: 1,
        position: [1792, 112],
    })
    BillingHandler = {};

    @node({
        id: 'handler-technical',
        name: "�?' Technical Handler",
        type: 'n8n-nodes-base.noOp',
        version: 1,
        position: [1792, 224],
    })
    TechnicalHandler = {};

    @node({
        id: 'handler-sales',
        name: "�?' Sales Handler",
        type: 'n8n-nodes-base.noOp',
        version: 1,
        position: [1792, 352],
    })
    SalesHandler = {};

    @node({
        id: 'handler-general',
        name: "�?' General Handler",
        type: 'n8n-nodes-base.noOp',
        version: 1,
        position: [1792, 512],
    })
    GeneralHandler = {};

    @node({
        id: 'escalate-invalid',
        name: '�s�️ Escalate: Invalid',
        type: 'n8n-nodes-base.noOp',
        version: 1,
        position: [1344, 512],
    })
    SEscalateInvalid = {};

    // =====================================================================
    // ROUTAGE ET CONNEXIONS
    // =====================================================================

    @links()
    defineRouting() {
        this.ManualTrigger.out(0).to(this.InputSupportMessages.in(0));
        this.InputSupportMessages.out(0).to(this.LlmClassify.in(0));
        this.LlmClassify.out(0).to(this.Parse.in(0));
        this.Parse.out(0).to(this.Validate.in(0));
        this.Validate.out(0).to(this.Valid.in(0));
        this.Valid.out(0).to(this.RouteCategory.in(0));
        this.Valid.out(1).to(this.SEscalateInvalid.in(0));
        this.RouteCategory.out(0).to(this.BillingHandler.in(0));
        this.RouteCategory.out(1).to(this.TechnicalHandler.in(0));
        this.RouteCategory.out(2).to(this.SalesHandler.in(0));
        this.RouteCategory.out(3).to(this.GeneralHandler.in(0));
    }
}
