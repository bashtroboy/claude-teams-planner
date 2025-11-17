import { Command } from 'commander';
import { GraphService } from '../services/graphService';
import { AuthProvider } from '../auth/authProvider';
import { Formatter } from '../utils/formatter';
import { ConfigManager } from '../utils/config';
import ora from 'ora';

export function registerPlansCommands(program: Command) {
  const plans = program
    .command('plans')
    .description('Manage Planner plans');

  plans
    .command('list')
    .description('List all available plans')
    .action(async () => {
      const spinner = ora('Loading plans...').start();

      try {
        const authProvider = new AuthProvider();
        const graphService = new GraphService(authProvider);

        const plansList = await graphService.listPlans();
        spinner.succeed('Plans loaded successfully');

        console.log('\n' + Formatter.formatPlansTable(plansList));

        if (plansList.length > 0) {
          console.log(
            '\n' +
              Formatter.info(
                `Found ${plansList.length} plan(s). Use 'planner config set-plan <plan-id>' to set a default.`
              )
          );
        }
      } catch (error) {
        spinner.fail('Failed to load plans');
        console.error(Formatter.error((error as Error).message));
        process.exit(1);
      }
    });

  plans
    .command('buckets')
    .description('List buckets in a plan')
    .option('-p, --plan <planId>', 'Plan ID')
    .action(async (options) => {
      const spinner = ora('Loading buckets...').start();

      try {
        const planId = options.plan || ConfigManager.get('defaultPlanId');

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

        const buckets = await graphService.listBuckets(planId);
        spinner.succeed('Buckets loaded successfully');

        console.log('\n' + Formatter.formatBucketsTable(buckets));

        if (buckets.length > 0) {
          console.log(
            '\n' +
              Formatter.info(
                `Found ${buckets.length} bucket(s). Use 'planner config set-bucket <bucket-id>' to set a default.`
              )
          );
        }
      } catch (error) {
        spinner.fail('Failed to load buckets');
        console.error(Formatter.error((error as Error).message));
        process.exit(1);
      }
    });
}
