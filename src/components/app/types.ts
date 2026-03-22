export interface Template {
  id: string;
  name: string;
  model: string;
  baseURL: string;
  apiKey: string;
}

export interface ProjectOverride {
  id: string;
  path: string;
  templateId: string;
}
