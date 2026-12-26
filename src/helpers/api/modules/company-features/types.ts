export type CompanyFeature = {
  feature: string;
  enabled: boolean;
  plan: string | null;
  config: Record<string, unknown>;
  updatedAt: string | null;
};

export type SetCompanyFeatureBody = {
  enabled: boolean;
  plan?: string | null;
  config?: Record<string, unknown>;
};
