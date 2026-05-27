export interface MessageLog {
  rowNo: number;
  sent: string;
  from: string;
  status: string;
  failedReason: string;
  createdAt: string;
  message: string;
}

export interface LogsTableProps {
  logs: MessageLog[];
  isLoading: boolean;
}
