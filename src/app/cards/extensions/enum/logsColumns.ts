export const columnsFields = [
  { label: "SI.", key: "rowNo" },
  { label: "From", key: "from" },
  { label: "To", key: "sent" },
  { label: "Message", key: "message" },
  { label: "Status", key: "status" },
  { label: "Failed Reason", key: "failedReason" },
  { label: "Created Date", key: "createdAt" },
] as const;

export const scheduleTablecolumnsFields = [
  // { label: "SI.", key: "rowNo" },
  { label: "From", key: "from" },
  { label: "To", key: "sent" },
  { label: "Message", key: "message" },
  { label: "Created Date", key: "createdAt" },
  { label: "Scheduled Date", key: "schedule" },
  { label: "Action", key: "cancel" },
] as const;
