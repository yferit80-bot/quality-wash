export type MachineType = 'Washing' | 'Drying' | 'Squeezing';
export const MACHINE_TYPES: MachineType[] = ['Washing', 'Drying', 'Squeezing'];

export type Section = 'Ground' | 'Random' | 'EFlow' | 'Neutral';
export const SECTIONS: Section[] = ['Ground', 'Random', 'EFlow', 'Neutral'];

export type Shift = 'Day' | 'Night';
export type Decision = 'SendToFinalInspection' | 'SendToRepair' | 'Ship';
export type InspectionResult = 'Passed' | 'Failed';

export interface Order {
  id: number;
  orderNumber: string;
  modelName: string;
  fabricType: string;
}

export interface Machine {
  id: number;
  name: string;
  machineType: MachineType;
}

export interface Defect {
  id: number;
  name: string;
  isDefect: boolean;
  sortOrder: number;
  section: Section;
  colorCode: string;
}

export interface NamedItem {
  id: number;
  name: string;
}

export interface UserDto {
  id: number;
  username: string;
  fullName: string;
  email: string;
  status: boolean;
  roleIds: number[];
  roleNames: string[];
  groupIds: number[];
  groupNames: string[];
}

export interface Person {
  id: number;
  fullName: string;
}

export interface LoginResponse {
  token: string;
  username: string;
  roles: string[];
}

export interface InspectionItem {
  defectId: number;
  name: string;
  isDefect: boolean;
  count: number;
  percent: number;
}

export interface Inspection {
  id: number;
  orderId: number;
  orderNumber: string;
  modelName: string;
  fabricType: string;
  section: Section;
  totalQuantity: number;
  brandaNumber: string;
  shift: Shift;
  checkedCount: number;
  defectiveCount: number;
  items: InspectionItem[];
  totalDefectCount: number;
  totalDefectPercent: number;
  isFinished: boolean;
  result: InspectionResult | null;
  decision: Decision | null;
  durationSeconds: number;
  note: string | null;
}

export interface InspectionRow {
  id: number;
  orderNumber: string;
  modelName: string;
  section: Section;
  shift: Shift;
  operatorName: string;
  supervisorName: string;
  totalQuantity: number;
  checkedCount: number;
  totalDefectPercent: number;
  result: InspectionResult | null;
  decision: Decision | null;
  durationSeconds: number;
  startedAt: string;
}
