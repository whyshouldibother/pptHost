export interface Presentation {
  id: string;
  title: string;
  description: string;
  githubUrl: string;
  entryPoint: string;
  visible: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface PresentationFormData {
  title: string;
  description: string;
  githubUrl: string;
  entryPoint: string;
  visible: boolean;
}