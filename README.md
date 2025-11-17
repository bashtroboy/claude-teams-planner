# Planner CLI

A powerful command-line interface for managing Microsoft Teams Planner tasks. Seamlessly create, update, and track tasks directly from your terminal using the Microsoft Graph API.

## Features

✅ **Plan Management**
- List all available Planner plans
- View buckets within plans
- Set default plan for quick task operations

✅ **Task Operations**
- Create tasks with due dates and assignments
- List tasks with filtering options (incomplete/complete)
- Update task details (title, progress, due date, description)
- Mark tasks as complete
- Delete tasks with confirmation

✅ **Configuration**
- Save default plan and bucket preferences
- Persistent configuration storage
- Environment-based authentication

✅ **Beautiful Output**
- Formatted tables for easy reading
- Color-coded status indicators
- Progress tracking and statistics

## Installation

### Prerequisites

- Node.js 16 or higher
- An Azure AD application registration
- Microsoft 365 account with access to Planner

### Setup

1. **Clone and install dependencies**

```bash
git clone <repository-url>
cd claude-teams-planner
npm install
```

2. **Build the project**

```bash
npm run build
```

3. **Link the CLI globally (optional)**

```bash
npm link
```

## Azure AD App Registration

Before using the CLI, you need to register an application in Azure AD:

1. Go to [Azure Portal - App Registrations](https://portal.azure.com/#blade/Microsoft_AAD_RegisteredApps/ApplicationsListBlade)

2. Click **New registration**

3. Configure the application:
   - **Name**: Planner CLI (or any name you prefer)
   - **Supported account types**: Accounts in any organizational directory (Any Azure AD directory - Multitenant)
   - **Redirect URI**: Leave empty for device code flow

4. After registration, note down the **Application (client) ID**

5. Grant API permissions:
   - Go to **API permissions**
   - Click **Add a permission**
   - Select **Microsoft Graph**
   - Choose **Delegated permissions**
   - Add the following permissions:
     - `Tasks.ReadWrite`
     - `Group.ReadWrite.All`
     - `User.Read`
   - Click **Grant admin consent** (if you have admin rights)

6. **(Optional)** Create a client secret for automated scenarios:
   - Go to **Certificates & secrets**
   - Click **New client secret**
   - Set an expiration period
   - Copy the secret value (shown only once)

## Configuration

1. **Create a `.env` file**

```bash
cp .env.example .env
```

2. **Edit `.env` with your credentials**

```env
CLIENT_ID=your-application-client-id
TENANT_ID=common  # or your specific tenant ID
CLIENT_SECRET=    # optional, for automation
```

## Usage

### First Time Setup

1. **Authenticate and list your plans**

```bash
planner plans list
```

On first run, you'll see a device code authentication prompt. Follow the instructions to authenticate.

2. **Set a default plan**

```bash
planner config set-plan <plan-id>
```

3. **(Optional) List and set a default bucket**

```bash
planner plans buckets
planner config set-bucket <bucket-id>
```

### Managing Tasks

**List all tasks**

```bash
planner list
```

**List only incomplete tasks**

```bash
planner list --incomplete
```

**Add a new task**

```bash
planner add "Review documentation"
```

**Add a task with due date**

```bash
planner add "Complete project" --due 2024-12-31
```

**Add a task to a specific bucket**

```bash
planner add "Design review" --bucket <bucket-id>
```

**Mark a task as complete**

```bash
planner complete <task-id>
```

**Update a task**

```bash
# Update title
planner update <task-id> --title "New title"

# Update progress
planner update <task-id> --progress 50

# Update due date
planner update <task-id> --due 2024-12-31

# Update description
planner update <task-id> --description "Detailed task description"

# Combine multiple updates
planner update <task-id> --title "Updated" --progress 75 --due 2024-12-31
```

**Delete a task**

```bash
planner delete <task-id>
```

### Configuration Commands

**View current configuration**

```bash
planner config show
```

**Set configuration values**

```bash
planner config set-plan <plan-id>
planner config set-bucket <bucket-id>
```

**Get a specific config value**

```bash
planner config get defaultPlanId
```

**Clear all configuration**

```bash
planner config clear
```

## Development

**Run in development mode**

```bash
npm run dev
```

**Build the project**

```bash
npm run build
```

**Watch mode for continuous compilation**

```bash
npm run watch
```

## Project Structure

```
claude-teams-planner/
├── src/
│   ├── commands/         # CLI command implementations
│   │   ├── tasks.ts      # Task management commands
│   │   ├── plans.ts      # Plan and bucket commands
│   │   └── config.ts     # Configuration commands
│   ├── services/         # Business logic
│   │   └── graphService.ts  # Microsoft Graph API integration
│   ├── auth/             # Authentication
│   │   └── authProvider.ts  # Azure AD authentication
│   ├── utils/            # Utility functions
│   │   ├── formatter.ts  # Output formatting
│   │   └── config.ts     # Configuration management
│   ├── types/            # TypeScript type definitions
│   │   └── index.ts
│   └── index.ts          # CLI entry point
├── dist/                 # Compiled JavaScript (generated)
├── .env.example          # Environment variables template
├── package.json
├── tsconfig.json
└── README.md
```

## Authentication Flows

### Device Code Flow (Recommended for CLI)

When `CLIENT_SECRET` is not provided, the CLI uses device code flow:

1. Run any command (e.g., `planner list`)
2. You'll see a device code and URL
3. Open the URL in your browser
4. Enter the device code
5. Sign in with your Microsoft account
6. Return to the CLI to continue

### Client Credentials Flow (For Automation)

When `CLIENT_SECRET` is provided:

- Authentication happens automatically
- Suitable for CI/CD and automation
- Requires a specific tenant ID (not 'common')

## Troubleshooting

**Authentication failed**

- Ensure your CLIENT_ID is correct
- Check that API permissions are granted
- Try clearing browser cookies and re-authenticating

**No plans found**

- Verify you have access to Planner in Microsoft Teams
- Ensure you're signed in with the correct account
- Check that permissions include `Group.ReadWrite.All`

**Task operations failing**

- Confirm you have write access to the plan
- Verify the plan/task IDs are correct
- Check that `Tasks.ReadWrite` permission is granted

**Premium plans not accessible**

- The Microsoft Graph API only supports basic Planner plans
- Premium plans are not accessible through the API

## API Permissions Reference

| Permission | Type | Description |
|------------|------|-------------|
| Tasks.ReadWrite | Delegated | Create, read, update, and delete tasks and plans |
| Group.ReadWrite.All | Delegated | Access to all groups (required for plans) |
| User.Read | Delegated | Sign in and read user profile |

## Limitations

- **Premium Plans**: The Microsoft Graph API does not support Premium Planner plans
- **Real-time Updates**: Changes may take a few seconds to appear in Teams
- **Attachments**: File attachments are not currently supported via CLI

## Contributing

Contributions are welcome! Please feel free to submit issues or pull requests.

## License

MIT

## Support

For issues and questions:
- Check the [Troubleshooting](#troubleshooting) section
- Review [Microsoft Graph Planner API documentation](https://learn.microsoft.com/en-us/graph/api/resources/planner-overview)
- Open an issue in this repository
