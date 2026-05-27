import { MessagePayloadType } from "../types/messageTypes";

export function buildPayload({
  portalId,
  objectId,
  objectType,
  email,
  phoneNumber,
  message,
  schedule,
  from,
  clientMessageId,
}: MessagePayloadType) {
  return {
    origin: {
      portalId,
      objectId,
      objectType,
      email,
      isTimeLine: true,
      schedule,
      from,
      clientMessageId,
    },
    fields: {
      "Phone Number": phoneNumber,
      Message: message,
    },
  };
}
