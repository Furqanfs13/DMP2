I want to explore a new **Custom HTML Report** functionality for our existing NPC (NextGen Pipeline Console).

For now, I only want an architecture proposal and a visual diagram. Do not implement anything yet.

First, inspect the existing repository to understand the current console and its configuration/data model.

### 1. User configuration

We want to introduce a new configuration field named:

**`s3_uri`**

This field will contain the S3 URI of the folder where the user's custom HTML report is stored.

Example:

`s3://tester-reports-bucket/reports/project-a/`

This configuration should be associated with the relevant metric/data product in our existing configuration table.

The existing default console reporting functionality must remain unchanged.

### 2. Terraform module for cross-account permissions

The S3 bucket belongs to Account A, whereas our NPC Lambda belongs to Account B.

We want to provide a Terraform module that the bucket-owning account can execute to configure the necessary permissions.

The module should handle:

- Updating the Lambda resource-based policy to allow the specified S3 bucket to invoke our Lambda.
- Updating the S3 bucket resource policy to allow our Lambda execution role to read the required HTML report.
- Configuring the S3 event notification to trigger our Lambda when an HTML report is uploaded or updated.

Keep the Terraform module configurable through inputs such as bucket name, bucket account ID, bucket Region, S3 prefix and NPC Lambda ARN.

Explain the permissions and responsibilities of both AWS accounts.

### 3. S3 upload and Lambda trigger

Whenever a tester uploads or updates an HTML report in the configured S3 folder:

- S3 should detect the object creation event.
- The configured S3 event notification should invoke our Lambda in Account B.
- The notification should be restricted using the configured folder prefix and `.html` suffix.

Explain how this works and what information S3 passes to Lambda.

### 4. Lambda configuration matching

Our Lambda can receive events from multiple S3 buckets and folders.

When Lambda receives an event, it should:

1. Extract the source bucket name and object key from the S3 event.
2. Construct or identify the corresponding S3 URI.
3. Query our existing configuration table.
4. Match the incoming S3 URI against the configured `s3_uri` values.
5. Identify which metric/data product the report belongs to.
6. Process the report and make it available to the corresponding console view.

Explain how this matching should work, including how to handle cases where no matching configuration is found.

### 5. Rendering through iframe

Once the HTML report is identified and available, our Angular console should render it using an iframe.

Explain the basic flow:

- How Lambda retrieves the HTML file.
- How the HTML report is made available to the browser securely.
- How Angular obtains the report URL.
- How the iframe displays the report inside the existing console.

Keep the initial implementation simple. Do not introduce ZIP extraction, multiple HTML pages or separate asset directories.

### 6. Assumptions and scope

For this initial version, assume:

- Each configured S3 folder contains a single HTML report that is updated/replaced when a newer report is generated.
- The HTML report is self-contained, with its CSS and JavaScript embedded.
- Only one HTML file is supported per configured S3 folder.
- The existing default console report remains available.
- Custom reports are an additional viewing option.

### 7. Deliverables

Provide:

1. A concise explanation of the proposed architecture.
2. A description of the Terraform module and its responsibilities.
3. An explanation of the S3 event-to-Lambda flow.
4. An explanation of Lambda's S3 URI matching against the configuration table.
5. An explanation of iframe rendering.
6. A simple, professional architecture diagram in Mermaid.
7. A rendered SVG or PNG diagram if the available tooling supports it.

The diagram should clearly distinguish Account A (tester-owned S3 bucket) and Account B (NPC Lambda and console).

Show the Terraform configuration/permission setup, S3 upload event, Lambda invocation, configuration-table lookup, HTML retrieval and iframe rendering.

Keep the explanation practical and concise. Clearly distinguish proposed functionality from existing implementation.

Do not implement the feature yet. I want to review the architecture and discuss it with my lead first.
