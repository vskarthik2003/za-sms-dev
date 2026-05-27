import { ChatMessage } from "../enum/contactList";
import { MessageLog } from "../types/messageLog";
import { formatSchedule } from "./formatDate";

export function mapApiMessageToChat(message: ChatMessage) {
  return {
    id: message.id,
    message: message.message,
    direction: message.direction,
    timestamp: message.timestamp,
    status: message.status,
    // add other fields if needed
    schedule: message.schedule,
    clientMessageId: message.client_message_id,
    fromPhoneNumber: message.from_phone_number,
    toPhoneNumber: message.to_phone_number,
  };
}

export function mapApiMessageLogger(log: MessageLog): Partial<MessageLog> {
  return {
    createdAt: String(log.createdAt ?? ""),
    sent: String(log.sent ?? ""),
    from: String(log.from ?? ""),
    status: String(log.status ?? ""),
    message: String(log.message ?? ""),
    failedReason: String(log.failedReason ?? ""),
    rowNo: Number(log.rowNo ?? 0),
  };
}

export const formatDateTime = (dateStr: string | undefined | null): string => {
  if (!dateStr) return "-";

  const date = new Date(dateStr);
  return isNaN(date.getTime())
    ? "-"
    : date.toLocaleString("en-US", {
        month: "numeric",
        day: "numeric",
        year: "numeric",
        hour: "numeric",
        minute: "2-digit",
        hour12: true,
      });
};

export const extractMessageBody = (
  response: string | undefined | null
): string => {
  try {
    const parsed = JSON.parse(response ?? "");
    const body = parsed.body ?? "-";
    return body.replace(/^Sent from your Twilio trial account - /, "");
  } catch {
    return "-";
  }
};

export const renderCellValue = (log: any, key: string): string => {
  if (!log) return "-";
  switch (key) {
    case "to":
      return log.sent ?? "-";
    case "from":
      return log.from ?? "-";
    case "status":
      return log.status ?? "-";
    case "failedReason":
      return log.failedReason?.trim() || "-";
    case "message":
      return log.message ?? "-";
    case "createdAt":
      return log.createdAt ? formatDateTime(log.createdAt) : "-";
    case "rowNo":
      return log.rowNo ? String(log.rowNo) : "-";
    default:
      return log[key] ?? "-";
  }
};

export const scheduleTableCellValue = (log: any, key: string): string => {
  if (!log) return "-";
  switch (key) {
    case "to":
      return log.sent ?? "-";
    case "from":
      return log.fromPhoneNumber ?? "-";
    case "sent":
      return log.toPhoneNumber ?? "-";
    case "message":
      return log.message ?? "-";
    case "schedule":
      return formatSchedule(log.schedule) ?? "-";
    case "createdAt":
      return log.timestamp ? formatDateTime(log.timestamp) : "-";
    // case "rowNo":
    //   return log.rowNo ? String(log.rowNo) : "-";
    default:
      return log[key] ?? "-";
  }
};
