export const contactList = {
  firstname: "",
  lastname: "",
  phone: "",
  portalId: "",
  objectId: "",
};

export interface ChatMessage {
  id?: string;
  contactId?: string;
  to_phone_number?: string;
  from_phone_number?: string;
  direction: string; // you can expand this
  message: string;
  status?: string;
  twilio_message_sid?: string;
  platform?: string;
  platform_id?: string;
  timestamp: string;
  created_at?: string;
  updated_at?: string;
  schedule?: {
    time :string | null,
    timezone : string | null,
  };
  __v?: number;
  client_message_id?:string;
  toPhoneNumber?: string;
  fromPhoneNumber?: string;
}

export interface MessageAreaProps {
  messages: ChatMessage[];
  crmOwnerName?: string;
  receiverName?: (val: string) => string;
}