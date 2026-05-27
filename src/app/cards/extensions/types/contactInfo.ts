export interface ContactInfo {
  firstname: string;
  lastname: string;
  phone: string;
  portalId: string;
  objectId: string;
  objectType?: string;
  email?: string;
}

export interface ContactDropdownType {
  label: string;
  value: string;
}

export interface FromContactDropdownType {
  label : string;
  value : string | number;
}

export interface ErrorState {
  date: boolean;
  time: boolean;
  timezone: boolean;
  from: boolean;
  message: boolean;
  isPastTime: boolean;
};