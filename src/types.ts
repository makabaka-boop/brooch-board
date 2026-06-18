export const STATUSES = ['待准备', '待示范', '制作中', '需协助', '完成展示'] as const;
export type Status = (typeof STATUSES)[number];

export const DIFFICULTIES = ['简单', '中等', '困难'] as const;
export type Difficulty = (typeof DIFFICULTIES)[number];

export interface Group {
  id: string;
  name: string;
  memberCount: number;
}

export interface Step {
  id: string;
  title: string;
  detail: string;
}

export interface BroochStyle {
  id: string;
  name: string;
  fabricType: string;
  stitchRequirement: string;
  accessoryCount: number;
  difficulty: Difficulty;
  estimatedDuration: string;
  demoNotes: string;
  alternativeMethods: string;
  steps: Step[];
  status: Status;
  groupId: string | null;
  assignee: string;
  createdAt: number;
}

export interface FilterState {
  fabricType: string;
  difficulty: string;
  status: string;
  groupId: string;
  assignee: string;
}

export interface ValidationWarning {
  styleId: string;
  type: 'accessory_low' | 'difficulty_cluster' | 'demo_duplicate' | 'alt_missing' | 'assignee_overload';
  message: string;
}

export interface AppData {
  styles: BroochStyle[];
  groups: Group[];
}
