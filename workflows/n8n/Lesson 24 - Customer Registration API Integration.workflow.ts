import { workflow, node, links } from '@n8n-as-code/transformer';

// <workflow-map>
// Workflow : Lesson 24 - Customer Registration API Integration
// Nodes   : 7  |  Connections: 6
//
// NODE INDEX
// ──────────────────────────────────────────────────────────────────
// Property name                    Node type (short)         Flags
// Webhook                            webhook
// ValidateEmailCode                  code
// IfEmailValid                       if
// EditFieldsTransform                set
// HttpRequestPostCustomer            httpRequest
// EditFieldsProcessResponse          set
// NoOpInvalidEmailBreak              noOp
//
// ROUTING MAP
// ──────────────────────────────────────────────────────────────────
// Webhook
//    → ValidateEmailCode
//      → IfEmailValid
//        → EditFieldsTransform
//          → HttpRequestPostCustomer
//            → EditFieldsProcessResponse
//       .out(1) → NoOpInvalidEmailBreak
// </workflow-map>

// =====================================================================
// METADATA DU WORKFLOW
// =====================================================================

@workflow({
    id: 'v0M32cNmXituqTCU',
    name: 'Lesson 24 - Customer Registration API Integration',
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
export class Lesson24CustomerRegistrationApiIntegrationWorkflow {
    // =====================================================================
    // CONFIGURATION DES NOEUDS
    // =====================================================================

    @node({
        id: 'webhook-node',
        webhookId: 'webhook-test',
        name: 'Webhook',
        type: 'n8n-nodes-base.webhook',
        version: 1,
        position: [240, 304],
    })
    Webhook = {
        httpMethod: 'POST',
        path: 'webhook-test',
        responseCode: 201,
        options: {},
    };

    @node({
        id: 'validate-email-code',
        name: 'Validate Email (Code)',
        type: 'n8n-nodes-base.code',
        version: 2,
        position: [464, 304],
    })
    ValidateEmailCode = {
        jsCode: `// Validate email: must exist and contain @
return items.map(item => {
  const email = item.json.body.email;
  const isValidEmail = email && email.trim() !== "" && email.includes("@");
  return {
    json: {
      ...item.json,
      emailValid: isValidEmail
    }
  };
});`,
    };

    @node({
        id: 'if-email-valid',
        name: 'IF - Email Valid?',
        type: 'n8n-nodes-base.if',
        version: 2,
        position: [688, 304],
    })
    IfEmailValid = {
        conditions: {
            options: {
                caseSensitive: true,
                leftValue: '',
                typeValidation: 'strict',
                version: 1,
            },
            conditions: [
                {
                    id: 'email-valid-condition',
                    leftValue: '={{ $json.emailValid }}',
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
        id: 'transform-data',
        name: 'Edit Fields - Transform',
        type: 'n8n-nodes-base.set',
        version: 3.4,
        position: [912, 224],
    })
    EditFieldsTransform = {
        assignments: {
            assignments: [
                {
                    id: 'customer-name',
                    name: 'customerName',
                    value: '={{ $json.body.name }}',
                    type: 'string',
                },
                {
                    id: 'customer-email',
                    name: 'customerEmail',
                    value: '={{ $json.body.email }}',
                    type: 'string',
                },
                {
                    id: 'customer-city',
                    name: 'customerCity',
                    value: '={{ $json.body.city }}',
                    type: 'string',
                },
                {
                    id: 'customer-label',
                    name: 'customerLabel',
                    value: '={{ $json.body.name }} - {{ $json.body.city }}',
                    type: 'string',
                },
            ],
        },
        options: {},
    };

    @node({
        id: 'http-request',
        name: 'HTTP Request - POST Customer',
        type: 'n8n-nodes-base.httpRequest',
        version: 4.1,
        position: [1120, 224],
    })
    HttpRequestPostCustomer = {
        method: 'POST',
        url: 'https://jsonplaceholder.typicode.com/users',
        sendBody: true,
        bodyParameters: {
            parameters: [
                {
                    name: 'name',
                    value: '={{ $json.customerName }}',
                },
                {
                    name: 'email',
                    value: '={{ $json.customerEmail }}',
                },
                {
                    name: 'city',
                    value: '={{ $json.customerCity }}',
                },
            ],
        },
        options: {},
    };

    @node({
        id: 'process-response',
        name: 'Edit Fields - Process Response',
        type: 'n8n-nodes-base.set',
        version: 3.4,
        position: [1344, 224],
    })
    EditFieldsProcessResponse = {
        assignments: {
            assignments: [
                {
                    id: 'api-response-id',
                    name: 'apiResponseId',
                    value: '={{ $json.id }}',
                    type: 'number',
                },
                {
                    id: 'api-response-name',
                    name: 'apiResponseName',
                    value: '={{ $json.name }}',
                    type: 'string',
                },
                {
                    id: 'sync-status',
                    name: 'syncStatus',
                    value: 'success',
                    type: 'string',
                },
            ],
        },
        options: {},
    };

    @node({
        id: 'invalid-email-break',
        name: 'No Op - Invalid Email (Break)',
        type: 'n8n-nodes-base.noOp',
        version: 1,
        position: [912, 384],
    })
    NoOpInvalidEmailBreak = {};

    // =====================================================================
    // ROUTAGE ET CONNEXIONS
    // =====================================================================

    @links()
    defineRouting() {
        this.Webhook.out(0).to(this.ValidateEmailCode.in(0));
        this.ValidateEmailCode.out(0).to(this.IfEmailValid.in(0));
        this.IfEmailValid.out(0).to(this.EditFieldsTransform.in(0));
        this.IfEmailValid.out(1).to(this.NoOpInvalidEmailBreak.in(0));
        this.EditFieldsTransform.out(0).to(this.HttpRequestPostCustomer.in(0));
        this.HttpRequestPostCustomer.out(0).to(this.EditFieldsProcessResponse.in(0));
    }
}
