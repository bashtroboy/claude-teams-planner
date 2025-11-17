export interface PlannerTask {
  id: string;
  title: string;
  percentComplete: number;
  dueDateTime?: string;
  assignments?: {
    [userId: string]: {
      assignedBy?: {
        user?: {
          displayName?: string;
          id?: string;
        };
      };
    };
  };
  bucketId?: string;
  planId: string;
  createdDateTime?: string;
}

export interface PlannerPlan {
  id: string;
  title: string;
  owner?: string;
  createdDateTime?: string;
}

export interface PlannerBucket {
  id: string;
  name: string;
  planId: string;
  orderHint?: string;
}

export interface TaskDetails {
  description?: string;
  previewType?: string;
  references?: any;
  checklist?: any;
}

export interface Config {
  tenantId?: string;
  clientId?: string;
  clientSecret?: string;
  defaultPlanId?: string;
  defaultBucketId?: string;
}
