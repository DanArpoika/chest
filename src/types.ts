export interface Entry {
  id: string;
  bagIdentifier: string;
  expressedDate: string;
  freezeDate: string;
  amountOz: number;
  used: boolean;
  usedDate: string | null;
}

export interface Store {
  entries: Entry[];
  dailyUsage?: number;
  weaningTarget?: string;
}

export interface PreFilledEntry {
  expressedDate?: string;
  freezeDateRaw?: string;
  bagIdentifier?: string;
}

export interface DateChoice {
  name: string;
  value: string;
}
