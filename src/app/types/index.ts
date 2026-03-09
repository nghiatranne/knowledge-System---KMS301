export type ItemType = 'template' | 'lesson' | 'checklist';

export type Tag =
  | 'scope'
  | 'timeline'
  | 'requirement'
  | 'risk'
  | 'testing'
  | 'communication'
  | 'deployment'
  | 'stakeholder'
  | 'change_request';

export type Severity = 'low' | 'medium' | 'high';
export type ChecklistPhase = 'kickoff' | 'go-live' | 'sprint';

export interface TemplateCard {
  id: string;
  type: 'template';
  title: string;
  description: string;
  tags: Tag[];
  purpose: string;
  whenToUse: string;
  structure: string[];
  tips: string[];
  author: string;
  createdAt: string;
  updatedAt: string;
  views: number;
}

export interface LessonLearned {
  id: string;
  type: 'lesson';
  title: string;
  description: string;
  tags: Tag[];
  context: string;
  problem: string;
  rootCause: string;
  solution: string;
  prevention: string;
  severity: Severity;
  projectName: string;
  author: string;
  createdAt: string;
  updatedAt: string;
  views: number;
}

export interface ChecklistItemEntry {
  id: string;
  text: string;
  category: string;
}

export interface Checklist {
  id: string;
  type: 'checklist';
  title: string;
  description: string;
  tags: Tag[];
  phase: ChecklistPhase;
  items: ChecklistItemEntry[];
  author: string;
  createdAt: string;
  updatedAt: string;
  views: number;
}

export type RepositoryItem = TemplateCard | LessonLearned | Checklist;

export interface NewTemplateForm {
  title: string;
  description: string;
  tags: Tag[];
  purpose: string;
  whenToUse: string;
  structure: string;
  tips: string;
  author: string;
}

export interface NewLessonForm {
  title: string;
  description: string;
  tags: Tag[];
  context: string;
  problem: string;
  rootCause: string;
  solution: string;
  prevention: string;
  severity: Severity;
  projectName: string;
  author: string;
}

export interface NewChecklistForm {
  title: string;
  description: string;
  tags: Tag[];
  phase: ChecklistPhase;
  items: string;
  author: string;
}
