import React, { useState } from "react";

import {
  BaseDate,
  BaseTime,
  Box,
  Button,
  DateInput,
  EmptyState,
  Flex,
  LoadingButton,
  Modal,
  ModalBody,
  ModalFooter,
  Select,
  TextArea,
  TimeInput,
  Text,
  Table,
  TableHead,
  TableRow,
  TableHeader,
  TableBody,
  TableCell,
} from "@hubspot/ui-extensions";

// Enums
import { ALIGN, GAP } from "../../enum/align";
import { ButtonSize, ButtonType, variant } from "../../enum/variants";
import { TextLabel } from "../../enum/textLable";

// Types
import { ScheduleMessageInputBoxProps } from "../../types/messageTypes";
import { ErrorState } from "../../types/contactInfo";
import { fromZonedTime, toZonedTime } from "date-fns-tz";
import { Timezones } from "../../enum/timezones";

// Internal components
import Spacing from "../spacing";
import { scheduleTablecolumnsFields } from "../../enum/logsColumns";
import { scheduleTableCellValue } from "../../services/messageBuilder";

const ScheduleMessageInputBox: React.FC<ScheduleMessageInputBoxProps> = ({
  input,
  setInput,
  isScheduleLoading,
  placeholder,
  handleSchedule,
  fromContact,
  handlefromContactChange,
  handleActionChange,
  contacts,
  selectedAction,
  handleCloseOverlay,
  selectedFromContact,
  messages,
  handleCancel,
  fetchRecentMessages,
  isRefreshLoading,
}) => {
  let content: React.ReactNode;

  const [scheduleDate, setScheduleDate] = useState<BaseDate | null>(null);
  const [scheduleTime, setScheduleTime] = useState<BaseTime | null>(null);
  const [scheduletimeZone, setScheduletimeZone] =
    useState<string>("Australia/Sydney");
  const [error, setError] = useState<ErrorState>({
    date: false,
    time: false,
    timezone: false,
    from: false,
    message: false,
    isPastTime: false,
  });

  const getNowInTimezone = () => {
    if (!scheduletimeZone) return new Date();
    return toZonedTime(new Date(), scheduletimeZone);
  };

  const isTodayInTimezone = (date: BaseDate | null) => {
    if (!date || !scheduletimeZone) return false;

    const now = getNowInTimezone();
    return (
      date.year === now.getFullYear() &&
      date.month === now.getMonth() &&
      date.date === now.getDate()
    );
  };

  const getMinTimeInTimezone = (): BaseTime => {
    const now = getNowInTimezone();
    return {
      hours: now.getHours(),
      minutes: now.getMinutes(),
    };
  };

  const isPastTimeWithTimezone = () => {
    if (!scheduleDate || !scheduleTime || !scheduletimeZone) return false;

    const isoLocal = `${scheduleDate.year}-${String(
      scheduleDate.month + 1
    ).padStart(2, "0")}-${String(scheduleDate.date).padStart(2, "0")}T${String(
      scheduleTime.hours
    ).padStart(2, "0")}:${String(scheduleTime.minutes).padStart(2, "0")}:00`;

    const selectedUTC = fromZonedTime(isoLocal, scheduletimeZone);
    return selectedUTC < new Date();
  };

  const getMinDateInTimezone = (): BaseDate | undefined => {
    if (!scheduletimeZone) return undefined;

    const now = toZonedTime(new Date(), scheduletimeZone);

    return {
      year: now.getFullYear(),
      month: now.getMonth(),
      date: now.getDate(),
    };
  };

  const handleScheduleSubmit = (modelId:string) => {
    let hasError = false;
    const newErrors: ErrorState = {
      date: false,
      time: false,
      timezone: false,
      from: false,
      message: false,
      isPastTime: false,
    };

    if (!selectedFromContact) {
      newErrors.from = true;
      hasError = true;
    }

    if (!scheduletimeZone) {
      newErrors.timezone = true;
      hasError = true;
    }

    if (!scheduleDate) {
      newErrors.date = true;
      hasError = true;
    }

    if (!scheduleTime) {
      newErrors.time = true;
      hasError = true;
    }

    if (!input) {
      newErrors.message = true;
      hasError = true;
    }

    if (
      scheduleDate &&
      scheduleTime &&
      scheduletimeZone &&
      isPastTimeWithTimezone()
    ) {
      newErrors.isPastTime = true;
      hasError = true;
    }
    setError(newErrors);
    if (hasError) return;

    const isoLocal = `${scheduleDate!.year}-${String(
      scheduleDate!.month + 1
    ).padStart(2, "0")}-${String(scheduleDate!.date).padStart(2, "0")}T${String(
      scheduleTime!.hours
    ).padStart(2, "0")}:${String(scheduleTime!.minutes).padStart(2, "0")}:00`;

    const utcDate = fromZonedTime(isoLocal, scheduletimeZone!);
    handleSchedule(utcDate.toISOString(), scheduletimeZone!, modelId);
  };

  const createScheduleModal = (modelId: string) => (
    <Modal
      id={modelId}
      title="Schedule Message"
      width="md"
      onClose={() => {
        setScheduleDate(null);
        setScheduleTime(null);
        setInput("");
        setError({
          date: false,
          from: false,
          message: false,
          time: false,
          timezone: false,
          isPastTime: false,
        });
      }}
    >
      <ModalBody>
        <Select
          label={TextLabel.from}
          name={TextLabel.actions}
          placeholder={placeholder.chooseFrom}
          required
          options={fromContact}
          onChange={(value) => {
            setError((prev) => ({
              ...prev,
              from: false,
            }));
            handlefromContactChange(value as string);
          }}
          error={error.from}
          validationMessage={error.from ? "From Number is required" : ""}
        />
        <Select
          label={TextLabel.Contact}
          name={TextLabel.actions}
          placeholder={placeholder.chooseContact}
          required
          options={contacts}
          value={selectedAction}
          onChange={(value) => handleActionChange(value as string)}
        />
        <Select
          label={TextLabel.timeZone}
          name="timezone"
          placeholder="Select timezone"
          onChange={(value) => {
            setScheduletimeZone(value as string);
            setScheduleDate(null);
            setScheduleTime(null);
            setError((prev) => ({
              ...prev,
              timezone: false,
            }));
          }}
          options={Timezones.map((tz) => ({
            label: tz.time_zone_string,
            value: tz.zone,
          }))}
          value={scheduletimeZone}
          error={error.timezone}
          validationMessage={error.timezone ? "Timezone is required" : ""}
        />

        <Flex gap={GAP.small}>
          <DateInput
            label="Date"
            name="scheduleDate"
            value={scheduleDate}
            min={getMinDateInTimezone()}
            onChange={(value) => {
              setScheduleDate(value);
              setScheduleTime(null);

              setError((prev) => ({
                ...prev,
                date: false,
              }));
            }}
            error={error.date}
            validationMessage={error.date ? "Date is required" : ""}
          />

          <TimeInput
            label="Time"
            name="scheduleTime"
            value={scheduleTime}
            min={
              isTodayInTimezone(scheduleDate)
                ? getMinTimeInTimezone()
                : undefined
            }
            onChange={(value) => {
              setScheduleTime(value);
              setError((prev) => ({
                ...prev,
                time: false,
                isPastTime: false,
              }));
            }}
            error={error.time || error?.isPastTime}
            validationMessage={
              error.time ? "Time is required" : (error?.isPastTime ? "Please select a future time" : "")
            }
          />
        </Flex>
        <Box flex="auto">
          <TextArea
            label="Write a Message"
            name={TextLabel.message}
            value={input}
            onChange={(value) => {
              setInput(value);
              setError((prev) => ({
                ...prev,
                message: false,
              }));
            }}
            placeholder={placeholder.typeMessage}
            rows={3}
            tooltip="Type your message here"
            maxLength={250}
            error={error.message}
            validationMessage={
              error.message
                ? "Message is required"
                : "This field allows a maximum of 250 characters"
            }
            readOnly={isScheduleLoading}
          />
        </Box>
        <Spacing />
        <Spacing />
        {/* <ModalFooter> */}
        <Flex justify={ALIGN.end} align={ALIGN.end} gap={GAP.small}>
          <Button
            variant={variant.secondary}
            size={ButtonSize.small}
            onClick={() => {
              setScheduleDate(null);
              setScheduleTime(null);
              setInput("");
              handleCloseOverlay(modelId);
            }}
          >
            {ButtonType.Cancel}
          </Button>
          <LoadingButton
            variant={variant.primary}
            size={ButtonSize.small}
            loading={isScheduleLoading}
            onClick={() => {
              handleScheduleSubmit(modelId);
            }}
          >
            {ButtonType.Schedule}
          </LoadingButton>
        </Flex>
      </ModalBody>
    </Modal>
  );

  if (!messages?.length) {
    content = (
      <Box>
        <EmptyState
          title="No scheduled SMS yet"
          imageName="emptyStateCharts"
          layout="vertical"
          reverseOrder
          imageWidth={150}
          flush={true}
        >
          <Text>Schedule an SMS to automatically send messages later.</Text>
        </EmptyState>
        <Flex justify="center">
          <LoadingButton
            variant={variant.primary}
            type={ButtonType.submit}
            size={ButtonSize.small}
            overlay={createScheduleModal('create-schedule-modal-v1')}
          >
            {ButtonType.Schedule}
          </LoadingButton>
        </Flex>
      </Box>
    );
  } else {
    content = (
      <>
        <Flex gap="extra-small" justify="end">
          <Button
            variant="secondary"
            size="extra-small"
            overlay={createScheduleModal('create-schedule-modal-v2')}
          >
            Create Schedule
          </Button>
          <LoadingButton
            onClick={fetchRecentMessages}
            loading={isRefreshLoading}
            variant="secondary"
            size="extra-small"
          >
            Refresh
          </LoadingButton>
        </Flex>
        <Spacing />
        <Spacing />
        <Box>
          <Table
            bordered
            paginated
            page={1}
            pageCount={1}
            onPageChange={() => {}}
            maxVisiblePageButtons={5}
            showButtonLabels={true}
            showFirstLastButtons={true}
          >
            <TableHead>
              <TableRow>
                {scheduleTablecolumnsFields.map(({ label }) => (
                  <TableHeader key={label} width="min">
                    {label}
                  </TableHeader>
                ))}
              </TableRow>
            </TableHead>

            <TableBody>
              {messages
                .sort(
                  (a, b) =>
                    new Date(b.timestamp).getTime() -
                    new Date(a.timestamp).getTime()
                )
                .map((msg: any, i: number) => (
                  <TableRow key={i}>
                    {scheduleTablecolumnsFields.map(({ key }) => (
                      <TableCell key={key} width="min">
                        {key !== "cancel" ? (
                          scheduleTableCellValue(msg, key)
                        ) : (
                          <Button
                            variant={variant.transparent}
                            size="extra-small"
                            overlay={
                              <Modal
                                title="Cancel Schedule"
                                width="md"
                                id="delete-user-modal"
                              >
                                <ModalBody>
                                  Are you sure you want to cancel the schedule?
                                </ModalBody>

                                <ModalFooter>
                                  <Button
                                    variant={variant.primary}
                                    size={ButtonSize.small}
                                    onClick={() => {
                                      handleCancel(msg.id || "");
                                    }}
                                  >
                                    Cancel Schedule
                                  </Button>
                                </ModalFooter>
                              </Modal>
                            }
                          >
                            Cancel
                          </Button>
                        )}
                      </TableCell>
                    ))}
                  </TableRow>
                ))}
            </TableBody>
          </Table>
        </Box>
      </>
    );
  }

  return (
    <Flex direction={ALIGN.COLUMN}>
      <Box flex="auto">{content}</Box>
    </Flex>
  );
};

export default ScheduleMessageInputBox;
