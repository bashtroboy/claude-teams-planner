import { Command } from 'commander';
import { GraphService } from '../services/graphService';
import { AuthProvider } from '../auth/authProvider';
import { Formatter } from '../utils/formatter';
import { ConfigManager } from '../utils/config';
import ora from 'ora';
import inquirer from 'inquirer';

export function registerTasksCommands(program: Command) {
  program
    .command('list')
    .description('List all tasks in a plan')
    .option('-p, --plan <planId>', 'Plan ID')
    .option('--incomplete', 'Show only incomplete tasks')
    .option('--complete', 'Show only completed tasks')
    .action(async (options) => {
      const spinner = ora('Loading tasks...').start();

      try {
        const planId = options.plan || ConfigManager.get('defaultPlanId');

        if (!planId) {
          spinner.fail('No plan specified');
          console.error(
            Formatter.error(
              'Please specify a plan ID with --plan or set a default plan with: planner config set-plan <plan-id>'
            )
          );
          process.exit(1);
        }

        const authProvider = new AuthProvider();
        const graphService = new GraphService(authProvider);

        let tasks = await graphService.listTasks(planId);

        // Filter tasks based on completion status
        if (options.incomplete) {
          tasks = tasks.filter((t) => t.percentComplete < 100);
        } else if (options.complete) {
          tasks = tasks.filter((t) => t.percentComplete === 100);
        }

        spinner.succeed('Tasks loaded successfully');

        console.log('\n' + Formatter.formatTasksTable(tasks));

        if (tasks.length > 0) {
          const incomplete = tasks.filter((t) => t.percentComplete < 100).length;
          const complete = tasks.filter((t) => t.percentComplete === 100).length;
          console.log(
            '\n' +
              Formatter.info(
                `Total: ${tasks.length} task(s) (${incomplete} incomplete, ${complete} complete)`
              )
          );
        }
      } catch (error) {
        spinner.fail('Failed to load tasks');
        console.error(Formatter.error((error as Error).message));
        process.exit(1);
      }
    });

  program
    .command('add <title>')
    .description('Add a new task')
    .option('-p, --plan <planId>', 'Plan ID')
    .option('-b, --bucket <bucketId>', 'Bucket ID')
    .option('-d, --due <date>', 'Due date (YYYY-MM-DD)')
    .option('-a, --assign <userIds...>', 'Assign to user IDs')
    .action(async (title, options) => {
      const spinner = ora('Creating task...').start();

      try {
        const planId = options.plan || ConfigManager.get('defaultPlanId');
        const bucketId = options.bucket || ConfigManager.get('defaultBucketId');

        if (!planId) {
          spinner.fail('No plan specified');
          console.error(
            Formatter.error(
              'Please specify a plan ID with --plan or set a default plan'
            )
          );
          process.exit(1);
        }

        const authProvider = new AuthProvider();
        const graphService = new GraphService(authProvider);

        let dueDateTime: string | undefined;
        if (options.due) {
          dueDateTime = new Date(options.due).toISOString();
        }

        const task = await graphService.createTask(
          planId,
          title,
          bucketId,
          dueDateTime,
          options.assign
        );

        spinner.succeed('Task created successfully');
        console.log('\n' + Formatter.success(`Created: ${task.title}`));
        console.log(Formatter.info(`Task ID: ${task.id}`));
      } catch (error) {
        spinner.fail('Failed to create task');
        console.error(Formatter.error((error as Error).message));
        process.exit(1);
      }
    });

  program
    .command('complete <taskId>')
    .description('Mark a task as complete')
    .action(async (taskId) => {
      const spinner = ora('Completing task...').start();

      try {
        const authProvider = new AuthProvider();
        const graphService = new GraphService(authProvider);

        const task = await graphService.completeTask(taskId);

        spinner.succeed('Task completed successfully');
        console.log('\n' + Formatter.success(`Completed: ${task.title}`));
      } catch (error) {
        spinner.fail('Failed to complete task');
        console.error(Formatter.error((error as Error).message));
        process.exit(1);
      }
    });

  program
    .command('delete <taskId>')
    .description('Delete a task')
    .option('-y, --yes', 'Skip confirmation')
    .action(async (taskId, options) => {
      try {
        const authProvider = new AuthProvider();
        const graphService = new GraphService(authProvider);

        // Get task details first
        const task = await graphService.getTask(taskId);

        if (!options.yes) {
          const { confirm } = await inquirer.prompt([
            {
              type: 'confirm',
              name: 'confirm',
              message: `Are you sure you want to delete "${task.title}"?`,
              default: false,
            },
          ]);

          if (!confirm) {
            console.log(Formatter.warning('Deletion cancelled'));
            return;
          }
        }

        const spinner = ora('Deleting task...').start();
        await graphService.deleteTask(taskId);

        spinner.succeed('Task deleted successfully');
        console.log('\n' + Formatter.success(`Deleted: ${task.title}`));
      } catch (error) {
        console.error(Formatter.error((error as Error).message));
        process.exit(1);
      }
    });

  program
    .command('update <taskId>')
    .description('Update task details')
    .option('-t, --title <title>', 'New title')
    .option('-d, --due <date>', 'Due date (YYYY-MM-DD)')
    .option('-p, --progress <percent>', 'Progress percentage (0-100)')
    .option('--description <text>', 'Task description')
    .action(async (taskId, options) => {
      const spinner = ora('Updating task...').start();

      try {
        const authProvider = new AuthProvider();
        const graphService = new GraphService(authProvider);

        // Get current task to get etag
        const currentTask = await graphService.getTask(taskId);
        const etag = (currentTask as any)['@odata.etag'];

        const updates: any = {};

        if (options.title) {
          updates.title = options.title;
        }

        if (options.due) {
          updates.dueDateTime = new Date(options.due).toISOString();
        }

        if (options.progress !== undefined) {
          const progress = parseInt(options.progress);
          if (progress < 0 || progress > 100) {
            spinner.fail('Invalid progress value');
            console.error(
              Formatter.error('Progress must be between 0 and 100')
            );
            process.exit(1);
          }
          updates.percentComplete = progress;
        }

        // Update basic task properties
        if (Object.keys(updates).length > 0) {
          await graphService.updateTask(taskId, updates, etag);
        }

        // Update description separately
        if (options.description) {
          await graphService.updateTaskDetails(taskId, options.description);
        }

        spinner.succeed('Task updated successfully');
        console.log('\n' + Formatter.success('Task updated'));
      } catch (error) {
        spinner.fail('Failed to update task');
        console.error(Formatter.error((error as Error).message));
        process.exit(1);
      }
    });
}
