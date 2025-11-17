import Conf from 'conf';
import { Config } from '../types';

const config = new Conf<Config>({
  projectName: 'planner-cli',
  defaults: {
    tenantId: undefined,
    clientId: undefined,
    clientSecret: undefined,
    defaultPlanId: undefined,
    defaultBucketId: undefined,
  },
});

export class ConfigManager {
  static get(key: keyof Config): string | undefined {
    return config.get(key);
  }

  static set(key: keyof Config, value: string): void {
    config.set(key, value);
  }

  static getAll(): Config {
    return config.store;
  }

  static clear(): void {
    config.clear();
  }

  static has(key: keyof Config): boolean {
    return config.has(key);
  }

  static delete(key: keyof Config): void {
    config.delete(key);
  }
}
