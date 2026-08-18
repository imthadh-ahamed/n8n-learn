import { workflow, node, links } from '@n8n-as-code/transformer';

// <workflow-map>
// Workflow : Lesson 24 - Customer Registration API Integration
// Nodes   : 6  |  Connections: 5
//
// NODE INDEX
// ──────────────────────────────────────────────────────────────────
// Property name                    Node type (short)         Flags
// Webhook                            webhook
// ValidateEmail                      if
// EditFieldsTransform                set
// HttpRequestPostCustomer            httpRequest
// EditFieldsProcessResponse          set
// NoOpInvalidEmail                   noOp
//
// ROUTING MAP
// ──────────────────────────────────────────────────────────────────
// Webhook
//    → ValidateEmail
//      → EditFieldsTransform
//        → HttpRequestPostCustomer
//          → EditFieldsProcessResponse
//     .out(1) → NoOpInvalidEmail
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
    settings: { executionOrder: 'v1', callerPolicy: 'workflowsFromSameOwner', availableInMCP: false },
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
        position: [240, 300],
    })
    Webhook = {
        path: 'webhook-test',
        options: {},
    };

    @node({
        id: 'validate-email',
        name: 'Validate Email',
        type: 'n8n-nodes-base.if',
        version: 2,
        position: [460, 300],
    })
    ValidateEmail = {
        conditions: {
            options: {
                caseSensitive: true,
                leftValue: '',
                typeValidation: 'strict',
            },
            conditions: [
                {
                    id: 'email-condition',
                    leftValue: '={{ $json.body.email }}',
                    rightValue: '',
                    operator: {
                        type: 'string',
                        operation: 'notEquals',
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
        position: [680, 220],
    })
    EditFieldsTransform = {
        mode: 'manual',
        duplicateItem: false,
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
        position: [900, 220],
    })
    HttpRequestPostCustomer = {
        method: 'POST',
        url: 'https://jsonplaceholder.typicode.com/users',
        sendBody: true,
        bodyParameters: {
            parameters: [],
        },
        options: {},
    };

    @node({
        id: 'process-response',
        name: 'Edit Fields - Process Response',
        type: 'n8n-nodes-base.set',
        version: 3.4,
        position: [1120, 220],
    })
    EditFieldsProcessResponse = {
        mode: 'manual',
        duplicateItem: false,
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
                    value: '=success',
                    type: 'string',
                },
            ],
        },
        options: {},
    };

    @node({
        id: 'invalid-email-handler',
        name: 'No Op - Invalid Email',
        type: 'n8n-nodes-base.noOp',
        version: 1,
        position: [680, 380],
    })
    NoOpInvalidEmail = {};

    // =====================================================================
    // ROUTAGE ET CONNEXIONS
    // =====================================================================

    @links()
    defineRouting() {
        this.Webhook.out(0).to(this.ValidateEmail.in(0));
        this.ValidateEmail.out(0).to(this.EditFieldsTransform.in(0));
        this.ValidateEmail.out(1).to(this.NoOpInvalidEmail.in(0));
        this.EditFieldsTransform.out(0).to(this.HttpRequestPostCustomer.in(0));
        this.HttpRequestPostCustomer.out(0).to(this.EditFieldsProcessResponse.in(0));
    }
}
