import { Client } from '@microsoft/microsoft-graph-client';
import { TokenCredentialAuthenticationProvider } from '@microsoft/microsoft-graph-client/authProviders/azureTokenCredentials';
import { AuthProvider } from '../auth/authProvider';
import { PlannerTask, PlannerPlan, PlannerBucket, TaskDetails } from '../types';

export class GraphService {
  private client: Client;

  constructor(authProvider: AuthProvider) {
    const authProviderCallback = new TokenCredentialAuthenticationProvider(
      authProvider.getCredential(),
      {
        scopes: ['https://graph.microsoft.com/.default'],
      }
    );

    this.client = Client.initWithMiddleware({
      authProvider: authProviderCallback,
    });
  }

  // Plans
  async listPlans(): Promise<PlannerPlan[]> {
    try {
      const response = await this.client
        .api('/me/planner/plans')
        .get();
      return response.value;
    } catch (error) {
      throw new Error(`Failed to list plans: ${error}`);
    }
  }

  async getPlan(planId: string): Promise<PlannerPlan> {
    try {
      return await this.client
        .api(`/planner/plans/${planId}`)
        .get();
    } catch (error) {
      throw new Error(`Failed to get plan: ${error}`);
    }
  }

  // Buckets
  async listBuckets(planId: string): Promise<PlannerBucket[]> {
    try {
      const response = await this.client
        .api(`/planner/plans/${planId}/buckets`)
        .get();
      return response.value;
    } catch (error) {
      throw new Error(`Failed to list buckets: ${error}`);
    }
  }

  // Tasks
  async listTasks(planId: string): Promise<PlannerTask[]> {
    try {
      const response = await this.client
        .api(`/planner/plans/${planId}/tasks`)
        .get();
      return response.value;
    } catch (error) {
      throw new Error(`Failed to list tasks: ${error}`);
    }
  }

  async getTask(taskId: string): Promise<PlannerTask> {
    try {
      return await this.client
        .api(`/planner/tasks/${taskId}`)
        .get();
    } catch (error) {
      throw new Error(`Failed to get task: ${error}`);
    }
  }

  async createTask(
    planId: string,
    title: string,
    bucketId?: string,
    dueDateTime?: string,
    assignments?: string[]
  ): Promise<PlannerTask> {
    try {
      const taskData: any = {
        planId,
        title,
      };

      if (bucketId) {
        taskData.bucketId = bucketId;
      }

      if (dueDateTime) {
        taskData.dueDateTime = dueDateTime;
      }

      if (assignments && assignments.length > 0) {
        taskData.assignments = {};
        assignments.forEach((userId) => {
          taskData.assignments[userId] = {
            '@odata.type': '#microsoft.graph.plannerAssignment',
            orderHint: ' !',
          };
        });
      }

      return await this.client
        .api('/planner/tasks')
        .post(taskData);
    } catch (error) {
      throw new Error(`Failed to create task: ${error}`);
    }
  }

  async updateTask(
    taskId: string,
    updates: Partial<PlannerTask>,
    etag: string
  ): Promise<PlannerTask> {
    try {
      return await this.client
        .api(`/planner/tasks/${taskId}`)
        .header('If-Match', etag)
        .patch(updates);
    } catch (error) {
      throw new Error(`Failed to update task: ${error}`);
    }
  }

  async completeTask(taskId: string): Promise<PlannerTask> {
    try {
      // First get the task to get its etag
      const task = await this.getTask(taskId);
      const etag = (task as any)['@odata.etag'];

      return await this.updateTask(
        taskId,
        { percentComplete: 100 },
        etag
      );
    } catch (error) {
      throw new Error(`Failed to complete task: ${error}`);
    }
  }

  async deleteTask(taskId: string): Promise<void> {
    try {
      // First get the task to get its etag
      const task = await this.getTask(taskId);
      const etag = (task as any)['@odata.etag'];

      await this.client
        .api(`/planner/tasks/${taskId}`)
        .header('If-Match', etag)
        .delete();
    } catch (error) {
      throw new Error(`Failed to delete task: ${error}`);
    }
  }

  async getTaskDetails(taskId: string): Promise<TaskDetails> {
    try {
      return await this.client
        .api(`/planner/tasks/${taskId}/details`)
        .get();
    } catch (error) {
      throw new Error(`Failed to get task details: ${error}`);
    }
  }

  async updateTaskDetails(
    taskId: string,
    description: string
  ): Promise<TaskDetails> {
    try {
      // First get the task details to get its etag
      const details = await this.getTaskDetails(taskId);
      const etag = (details as any)['@odata.etag'];

      return await this.client
        .api(`/planner/tasks/${taskId}/details`)
        .header('If-Match', etag)
        .patch({ description });
    } catch (error) {
      throw new Error(`Failed to update task details: ${error}`);
    }
  }
}
