import { ChatMessage } from "../enum/contactList";
import { ContactDropdownType, FromContactDropdownType } from "./contactInfo";

export interface MessagePayloadType {
  portalId: string;
  objectId: string;
  objectType: string;
  email: string;
  phoneNumber: string;
  message: string;
  schedule?: {
    time :string | null,
    timezone : string | null,
  };
  from?:string | null;
  clientMessageId?: string | null;
}

export interface MessageInputBoxProps {
  input: string;
  setInput: (val: string) => void;
  isLoading: boolean;
  handleSend: () => void;
  placeholder: { typeMessage: string };
  messageError: {message : boolean};
  setMessageError: any;
}

export interface ScheduleMessageInputBoxProps {
  input: string;
  setInput: (val: string) => void;
  isScheduleLoading: boolean;
  handleSchedule: (scheduledTime: string, timezone: string, modelId:string) => void;
  placeholder: { typeMessage: string, chooseContact:string, chooseFrom:string };
  handlefromContactChange: (val: string) => void;
  fromContact: FromContactDropdownType[];
  contacts: ContactDropdownType[];
  handleActionChange: (val : string) => void;
  selectedAction: string;
  handleCloseOverlay: (id : string) => void;
  selectedFromContact: string;
  messages: ChatMessage[];
  handleCancel: (messageId:string)=> void;
  fetchRecentMessages: ()=> void;
  isRefreshLoading: boolean;
}
