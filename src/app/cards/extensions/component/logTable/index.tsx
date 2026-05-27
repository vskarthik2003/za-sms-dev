import React from "react";

// HubSpot UI Extensions
import {
  Text,
  Box,
  Table,
  TableHead,
  TableBody,
  TableRow,
  TableHeader,
  TableCell,
  EmptyState,
  LoadingSpinner,
} from "@hubspot/ui-extensions";

// Internal Enums & Types
import { columnsFields } from "../../enum/logsColumns";
import { LogsTableProps } from "../../types/messageLog";
import { renderCellValue } from "../../services/messageBuilder";
import Spacing from "../spacing";

interface LogsTablePanelSectionProps extends LogsTableProps {
  currentPage: number;
  perPage: number;
  totalLogs: number;
  onPageChange: (page: number) => void;
}

const LogsTablePanelSection: React.FC<LogsTablePanelSectionProps> = ({
  logs,
  isLoading,
  currentPage,
  perPage,
  totalLogs,
  onPageChange,
}) => {
  const totalPages = Math.ceil(totalLogs / perPage);
  let content: React.ReactNode;
  if (isLoading) {
    content = (
      <Box alignSelf="center">
        <Spacing />
        <LoadingSpinner layout="centered" label="Loading logs..." size="sm" />
      </Box>
    );
  } else if (!logs?.length) {
    content = (
      <EmptyState title="Nothing here yet" layout="vertical" reverseOrder>
        <Text>No logs found.</Text>
      </EmptyState>
    );
  } else {
    content = (
      <Table
        bordered
        paginated
        page={currentPage}
        pageCount={totalPages}
        onPageChange={onPageChange}
        maxVisiblePageButtons={5}
        showButtonLabels={true}
        showFirstLastButtons={true}
      >
        <TableHead>
          <TableRow>
            {columnsFields.map(({ label }) => (
              <TableHeader key={label} width="min">
                {label}
              </TableHeader>
            ))}
          </TableRow>
        </TableHead>

        <TableBody>
          {logs.map((log, i) => (
            <TableRow key={i}>
              {columnsFields.map(({ key }) => (
                <TableCell key={key} width="min">
                  {renderCellValue(log, key) ?? "-"}
                </TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    );
  }

  return <Box>{content}</Box>;
};

export default LogsTablePanelSection;
