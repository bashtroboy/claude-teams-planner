#!/usr/bin/env node

import { Command } from 'commander';
import { registerTasksCommands } from './commands/tasks';
import { registerPlansCommands } from './commands/plans';
import { registerConfigCommands } from './commands/config';
import chalk from 'chalk';

const program = new Command();

program
  .name('planner')
  .description('CLI tool for managing Microsoft Teams Planner tasks')
  .version('1.0.0');

// Register all command groups
registerTasksCommands(program);
registerPlansCommands(program);
registerConfigCommands(program);

// Add help examples
program.addHelpText(
  'after',
  `
${chalk.bold('Examples:')}

  ${chalk.cyan('# List all available plans')}
  $ planner plans list

  ${chalk.cyan('# Set a default plan')}
  $ planner config set-plan <plan-id>

  ${chalk.cyan('# List buckets in a plan')}
  $ planner plans buckets

  ${chalk.cyan('# List all tasks')}
  $ planner list

  ${chalk.cyan('# List only incomplete tasks')}
  $ planner list --incomplete

  ${chalk.cyan('# Add a new task')}
  $ planner add "Review documentation"

  ${chalk.cyan('# Add a task with due date')}
  $ planner add "Complete project" --due 2024-12-31

  ${chalk.cyan('# Add a task to a specific bucket')}
  $ planner add "Design review" --bucket <bucket-id>

  ${chalk.cyan('# Mark a task as complete')}
  $ planner complete <task-id>

  ${chalk.cyan('# Update a task')}
  $ planner update <task-id> --title "New title" --progress 50

  ${chalk.cyan('# Delete a task')}
  $ planner delete <task-id>

${chalk.bold('Setup:')}

  1. Create a .env file with your Microsoft App credentials:
     CLIENT_ID=your-client-id
     TENANT_ID=your-tenant-id (optional, defaults to 'common')
     CLIENT_SECRET=your-client-secret (optional, for automation)

  2. Register an app in Azure AD:
     https://portal.azure.com/#blade/Microsoft_AAD_RegisteredApps/ApplicationsListBlade

  3. Grant the following Microsoft Graph API permissions:
     - Tasks.ReadWrite
     - Group.ReadWrite.All
     - User.Read

${chalk.bold('Documentation:')}

  For more information, visit:
  https://github.com/your-repo/planner-cli
`
);

// Error handling
program.exitOverride();

try {
  program.parse(process.argv);
} catch (error: any) {
  if (error.code !== 'commander.help' && error.code !== 'commander.version') {
    console.error(chalk.red('Error:'), error.message);
    process.exit(1);
  }
}

// Show help if no command provided
if (!process.argv.slice(2).length) {
  program.outputHelp();
}
