import { Command } from 'commander';
import { ConfigManager } from '../utils/config';
import { Formatter } from '../utils/formatter';
import chalk from 'chalk';

export function registerConfigCommands(program: Command) {
  const config = program
    .command('config')
    .description('Manage configuration settings');

  config
    .command('show')
    .description('Show current configuration')
    .action(() => {
      const settings = ConfigManager.getAll();

      console.log('\n' + chalk.bold('Current Configuration:'));
      console.log('─'.repeat(50));

      Object.entries(settings).forEach(([key, value]) => {
        const displayValue = value || chalk.gray('(not set)');
        console.log(`${chalk.cyan(key)}: ${displayValue}`);
      });

      console.log('─'.repeat(50) + '\n');

      if (!settings.defaultPlanId) {
        console.log(
          Formatter.info(
            'Tip: Set a default plan with: planner config set-plan <plan-id>'
          )
        );
      }
    });

  config
    .command('set-plan <planId>')
    .description('Set the default plan ID')
    .action((planId) => {
      ConfigManager.set('defaultPlanId', planId);
      console.log(Formatter.success(`Default plan set to: ${planId}`));
    });

  config
    .command('set-bucket <bucketId>')
    .description('Set the default bucket ID')
    .action((bucketId) => {
      ConfigManager.set('defaultBucketId', bucketId);
      console.log(Formatter.success(`Default bucket set to: ${bucketId}`));
    });

  config
    .command('clear')
    .description('Clear all configuration settings')
    .action(() => {
      ConfigManager.clear();
      console.log(Formatter.success('Configuration cleared'));
    });

  config
    .command('set <key> <value>')
    .description('Set a configuration value')
    .action((key, value) => {
      ConfigManager.set(key as any, value);
      console.log(Formatter.success(`Set ${key} = ${value}`));
    });

  config
    .command('get <key>')
    .description('Get a configuration value')
    .action((key) => {
      const value = ConfigManager.get(key as any);
      if (value) {
        console.log(value);
      } else {
        console.log(Formatter.warning(`${key} is not set`));
      }
    });
}
