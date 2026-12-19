export type PageId =
  | 'home'
  | 'chat'
  | 'models'
  | 'roadmap'
  | 'developers'
  | 'about'
  | 'contact';

export type ChatMode = 'general' | 'code' | 'document' | 'multilingual';

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  createdAt: string;
  mode?: ChatMode;
  error?: boolean;
  documentName?: string;
}

export interface ChatSession {
  id: string;
  title: string;
  mode: ChatMode;
  language: string;
  messages: ChatMessage[];
  updatedAt: string;
}

export interface DivisionInfo {
  index: string;
  name: string;
  shortName: string;
  stage: string;
  summary: string;
  scope: string;
  targetPage: PageId;
  chatMode?: ChatMode;
  featured?: boolean;
}

export interface ModelEntry {
  id: string;
  name: string;
  division: string;
  category: 'Prototype' | 'Planned' | 'External Host';
  parameters: string;
  contextLength: string;
  architecture: string;
  datasets: string;
  computeTarget: string;
  license: string;
  benchmarkStatus: string;
  summary: string;
  intendedUse: string;
  limitations: string[];
  safetyNotes: string[];
  trainingSteps: string[];
}

export interface RoadmapPhase {
  index: string;
  timeframe: string;
  title: string;
  status: string;
  goal: string;
  deliverables: string[];
  budgetNote: string;
}

export interface InquiryRecord {
  receiptId: string;
  category: string;
  name: string;
  email: string;
  organization: string;
  message: string;
  receivedAt: string;
}
