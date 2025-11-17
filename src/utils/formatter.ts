import { PlannerTask, PlannerPlan, PlannerBucket } from '../types';
import chalk from 'chalk';
import { table } from 'table';

export class Formatter {
  static formatTask(task: PlannerTask, showId = false): string {
    const status = task.percentComplete === 100 ? '✓' : '○';
    const statusColor = task.percentComplete === 100 ? chalk.green : chalk.yellow;

    const title = task.percentComplete === 100
      ? chalk.gray.strikethrough(task.title)
      : chalk.white(task.title);

    const dueDate = task.dueDateTime
      ? chalk.cyan(`Due: ${new Date(task.dueDateTime).toLocaleDateString()}`)
      : '';

    const id = showId ? chalk.gray(`[${task.id}]`) : '';

    return `${statusColor(status)} ${title} ${dueDate} ${id}`.trim();
  }

  static formatTasksTable(tasks: PlannerTask[]): string {
    if (tasks.length === 0) {
      return chalk.yellow('No tasks found.');
    }

    const data = [
      ['Status', 'Title', 'Due Date', 'Progress', 'ID'],
      ...tasks.map(task => [
        task.percentComplete === 100 ? chalk.green('✓') : chalk.yellow('○'),
        task.percentComplete === 100
          ? chalk.gray.strikethrough(task.title)
          : task.title,
        task.dueDateTime
          ? new Date(task.dueDateTime).toLocaleDateString()
          : '-',
        `${task.percentComplete}%`,
        chalk.gray(task.id.substring(0, 8) + '...')
      ])
    ];

    return table(data, {
      border: {
        topBody: '─',
        topJoin: '┬',
        topLeft: '┌',
        topRight: '┐',
        bottomBody: '─',
        bottomJoin: '┴',
        bottomLeft: '└',
        bottomRight: '┘',
        bodyLeft: '│',
        bodyRight: '│',
        bodyJoin: '│',
        joinBody: '─',
        joinLeft: '├',
        joinRight: '┤',
        joinJoin: '┼'
      }
    });
  }

  static formatPlansTable(plans: PlannerPlan[]): string {
    if (plans.length === 0) {
      return chalk.yellow('No plans found.');
    }

    const data = [
      ['Title', 'Created', 'ID'],
      ...plans.map(plan => [
        chalk.white(plan.title),
        plan.createdDateTime
          ? new Date(plan.createdDateTime).toLocaleDateString()
          : '-',
        chalk.gray(plan.id.substring(0, 12) + '...')
      ])
    ];

    return table(data, {
      border: {
        topBody: '─',
        topJoin: '┬',
        topLeft: '┌',
        topRight: '┐',
        bottomBody: '─',
        bottomJoin: '┴',
        bottomLeft: '└',
        bottomRight: '┘',
        bodyLeft: '│',
        bodyRight: '│',
        bodyJoin: '│',
        joinBody: '─',
        joinLeft: '├',
        joinRight: '┤',
        joinJoin: '┼'
      }
    });
  }

  static formatBucketsTable(buckets: PlannerBucket[]): string {
    if (buckets.length === 0) {
      return chalk.yellow('No buckets found.');
    }

    const data = [
      ['Name', 'ID'],
      ...buckets.map(bucket => [
        chalk.white(bucket.name),
        chalk.gray(bucket.id.substring(0, 12) + '...')
      ])
    ];

    return table(data, {
      border: {
        topBody: '─',
        topJoin: '┬',
        topLeft: '┌',
        topRight: '┐',
        bottomBody: '─',
        bottomJoin: '┴',
        bottomLeft: '└',
        bottomRight: '┘',
        bodyLeft: '│',
        bodyRight: '│',
        bodyJoin: '│',
        joinBody: '─',
        joinLeft: '├',
        joinRight: '┤',
        joinJoin: '┼'
      }
    });
  }

  static success(message: string): string {
    return chalk.green('✓ ') + message;
  }

  static error(message: string): string {
    return chalk.red('✗ ') + message;
  }

  static info(message: string): string {
    return chalk.blue('ℹ ') + message;
  }

  static warning(message: string): string {
    return chalk.yellow('⚠ ') + message;
  }
}
