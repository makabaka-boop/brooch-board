export type Difficulty = "入门" | "进阶" | "挑战";

export const DIFFICULTIES: Difficulty[] = ["入门", "进阶", "挑战"];

export type BroochStatus =
  | "待准备"
  | "待示范"
  | "制作中"
  | "需协助"
  | "完成展示";

export const STATUSES: BroochStatus[] = [
  "待准备",
  "待示范",
  "制作中",
  "需协助",
  "完成展示",
];

export interface Brooch {
  id: string;
  name: string;
  fabric: string;
  stitch: string;
  accessoryCount: number;
  difficulty: Difficulty;
  durationMinutes: number;
  demoNote: string;
  alternative: string;
  status: BroochStatus;
  groupId: string | null;
  memberId: string | null;
  createdAt: number;
  updatedAt: number;
}

export interface Group {
  id: string;
  name: string;
  color: string;
}

export interface Member {
  id: string;
  name: string;
  groupId: string;
}

export interface FilterState {
  search: string;
  fabrics: string[];
  difficulties: Difficulty[];
  statuses: BroochStatus[];
  groupIds: string[];
  memberIds: string[];
}

export type IssueLevel = "info" | "warn" | "danger";

export interface Issue {
  id: string;
  level: IssueLevel;
  rule: "R1" | "R2" | "R3" | "R4" | "R5";
  title: string;
  detail: string;
  broochIds: string[];
}

export interface BoardState {
  version: number;
  broochs: Brooch[];
  groups: Group[];
  members: Member[];
  filter: FilterState;
}
