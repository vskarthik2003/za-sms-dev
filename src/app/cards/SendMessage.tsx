// External libraries
import { useEffect, useState } from "react";
import {
  hubspot,
  Select,
  Tile,
  Tabs,
  Tab,
  Flex,
  LoadingButton,
} from "@hubspot/ui-extensions";
import { useCrmProperties, useAssociations } from "@hubspot/ui-extensions/crm";

// Components
import Spacing from "./extensions/component/spacing";
import MessageArea from "./extensions/component/messageArea";
import MessageInputBox from "./extensions/component/footerArea";

// Enums and types
import { FETCHOBJ } from "./extensions/enum/fetchObjects";
import { ChatMessage, contactList } from "./extensions/enum/contactList";
import { placeholder, TABEVALUE, TextLabel } from "./extensions/enum/textLable";
import {
  ContactDropdownType,
  ContactInfo,
  FromContactDropdownType,
} from "./extensions/types/contactInfo";
import { MessageLog } from "./extensions/types/messageLog";

// Services
import { formatContact } from "./extensions/services/formatContact";
import service from "./extensions/services/messager.service";
import messageService from "./extensions/services/messagerSend.service";
import { buildPayload } from "./extensions/services/buildMessagePayload";
import {
  mapApiMessageLogger,
  mapApiMessageToChat,
} from "./extensions/services/messageBuilder";
import LogsTablePanelSection from "./extensions/component/logTable";
import ScheduleMessageInputBox from "./extensions/component/ScheduleFooterArea";
import { v1 as uuidv1 } from "uuid";
import { ALIGN } from "./extensions/enum/align";
import { variant } from "./extensions/enum/variants";

hubspot.extend(({ context, actions }: any) => (
  <Messenger context={context} actions={actions} />
));

export function Messenger({ context, actions }: any) {
  const [input, setInput] = useState("");
  const [selectedAction, setSelectedAction] = useState<string>("");
  const [isLoading, setIsLoading] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [messagesLogs, setMessagesLogs] = useState<MessageLog[]>([]);
  const [contactInfo, setContactInfo] = useState<ContactInfo>(contactList);
  const [contacts, setContacts] = useState<ContactDropdownType[]>([]);
  const [isFetching, setIsFetching] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [perPage, setPerPage] = useState(10);
  const [totalLogs, setTotalLogs] = useState(0);
  const [fromContact, setFromContact] = useState<FromContactDropdownType[]>([]);
  const [selectedFromContact, setSelectedFromContact] = useState<string>("");
  const [isScheduleLoading, setIsScheduleLoading] = useState(false);
  const [scheduledMessages, setScheduledMessages] = useState<ChatMessage[]>([]);
  const [isRefreshLoading, setIsRefreshLoading] = useState<boolean>(false);
  const [messageError, setMessageError] = useState<{ message: boolean }>({
    message: false,
  });
  const [crmOwnerName, setCrmOwnerName] = useState<string>("");
  const objectType = context?.crm?.objectTypeId;

  useEffect(() => {
    setCrmOwnerName(
      context?.user?.firstName + " " + context?.user?.lastName || "",
    );
    actions
      .fetchCrmObjectProperties(FETCHOBJ)
      .then((properties: ContactInfo) => {
        setContactInfo(properties);
        const newContact = formatContact(properties);

        const getNumberProperty = async () => {
          await handleGetAircallNumbersProperties();
        };
        getNumberProperty();

        setContacts((prev) => {
          const exists = prev.some((c) => c.value === newContact.value);
          const updated = exists ? prev : [...prev, newContact];

          // Set default selected action only if it's empty and we have at least one contact
          if (updated?.length > 0 && !selectedAction) {
            setSelectedAction(updated?.[0]?.value);
          }
          return updated;
        });
      })
      .catch((error: any) => {
        console.error("Error fetching CRM properties:", error);
      });
  }, [context, actions, selectedAction]);

  async function fetchMessages(
    portalId: string,
    objectId: string,
    phoneNumber: string,
  ) {
    try {
      const response = await service.getMessageList(
        portalId,
        objectId,
        phoneNumber,
      );
      const mapped = response?.data?.map(mapApiMessageToChat);
      const scheduledMsgs = mapped.filter(
        (sms: any) => sms?.status === "scheduled",
      );
      const msgs = mapped.filter((sms: any) => sms?.status !== "scheduled");
      setScheduledMessages((prev) => mergeMessages(prev, scheduledMsgs));
      setMessages((prev) => mergeMessages(prev, msgs)); // setMessages should be called before returning

      return mapped;
    } catch (error) {
      console.error("Error fetching contact list:", error);
      return [];
    }
  }

  async function getLogs(
    portalId: string,
    objectId: string,
    page: number = 1,
    perPage: number = 10,
  ) {
    try {
      const response = await service.getMessageLogs(
        portalId,
        objectId,
        page,
        perPage,
      );
      const logs = response.data?.logs?.map(mapApiMessageLogger) || [];
      setMessagesLogs(logs);

      const meta = response.data?.metaData;
      setCurrentPage(meta?.page || 1);
      setPerPage(meta?.perPage || 10);
      setTotalLogs(meta?.total || 0);

      return logs;
    } catch (error) {
      console.error("Error fetching message logs:", error);
      setMessagesLogs([]);
      return [];
    }
  }

  const handleTabChange = async (tabId: string) => {
    setInput("");
    setSelectedFromContact("");
    setMessageError({ message: false });
    if (tabId === TABEVALUE.auditLog) {
      if (!context.crm || !context.portal.id) return;

      setIsFetching(true);
      const { objectId } = context.crm;
      const portalId = context.portal.id;

      await getLogs(portalId, objectId, currentPage, perPage);

      setIsFetching(false);
    }
  };

  const { properties } = useCrmProperties(["phone"]);
  const fetchAssociationProperties = useAssociations({
    toObjectType: "0-1",
    properties: ["firstname", "lastname", "phone"],
  });

  const fetchAndSetMessages = async () => {
    if (!context.crm || !context.portal.id) return;
    const { objectId } = context.crm;
    const portalId = context.portal.id;
    try {
      const result = await Promise.race([
        fetchMessages(
          portalId,
          objectId,
          (properties?.phone || selectedAction) as string,
        ),
        new Promise((_, reject) =>
          setTimeout(() => reject(new Error("Timeout")), 3000),
        ),
      ]);

      if (result?.length) {
        const scheduledMsgs = result.filter(
          (sms: any) => sms?.status === "scheduled",
        );
        const msgs = result.filter((sms: any) => sms?.status !== "scheduled");
        setScheduledMessages((prev) => mergeMessages(prev, scheduledMsgs));
        setMessages((prev) => mergeMessages(prev, msgs));
      }
      if (isRefreshLoading) {
        actions.addAlert({
          title: "Messages updated",
          message: "The latest messages were fetched successfully.",
          type: "success",
        });
      }
      setIsRefreshLoading(false);
    } catch (err) {
      setIsRefreshLoading(false);
      console.warn("Message fetch failed or timed out:", err);
    }
  };

  useEffect(() => {
    // Initial fetch
    if (properties?.phone) fetchAndSetMessages();
    if (!fetchAssociationProperties?.isLoading) {
      const associationNumbers = fetchAssociationProperties?.results?.map(
        (number) => {
          return {
            label:
              (number?.properties?.firstname || "") +
              " " +
              (number?.properties?.lastname || ""),
            value: number?.properties?.phone || "",
          };
        },
      );
      setContacts(associationNumbers);
      if (associationNumbers.length > 0 && selectedAction === "") {
        setSelectedAction(associationNumbers[0].value);
      }
      // setContacts((prev) => {
      //   if (associationNumbers?.length > 0 && !selectedAction) {
      //     setSelectedAction(associationNumbers?.[0]?.value);
      //   }
      //   return [...prev, ...associationNumbers];
      // });
    }

    // Set up interval
    const intervalId = setInterval(() => {
      fetchAndSetMessages();
    }, 10000);

    // Cleanup
    return () => {
      clearInterval(intervalId);
    };
  }, [
    context.crm,
    context.portal.id,
    properties?.phone,
    fetchAssociationProperties?.isLoading,
    selectedAction,
  ]);

  const getObjectType = () => {
    switch (objectType) {
      case "0-1":
        return TextLabel.CONTACT;
      case "0-2":
        return TextLabel.COMPANY;
      case "0-3":
        return TextLabel.DEAL;
      default:
        return TextLabel.CONTACT;
    }
  };

  const handleSend = async () => {
    const uuid = uuidv1();
    if (!selectedFromContact) {
      actions.addAlert({
        title: "Required",
        message: `From Number is required`,
        type: "danger",
      });
      return;
    }
    if (!input.trim()) return;
    setIsLoading(true);
    const userMessage = input;

    const { objectId } = context.crm;
    const portalId = context.portal.id;
    const email = context.user.email;
    const phoneNumber = selectedAction ?? contactInfo?.phone;

    const payload = buildPayload({
      portalId,
      objectId,
      objectType: getObjectType(),
      email,
      phoneNumber,
      message: userMessage,
      from: selectedFromContact,
      clientMessageId: uuid,
    });
    try {
      await messageService.messageSend(payload);
      actions.addAlert({
        title: "Message sent successfully",
        message: `Message sent to ${phoneNumber}`,
        type: "success",
      });
    } catch (error) {
      console.error("Send error:", error);
    } finally {
      setMessages((prev) => [
        ...prev,
        {
          direction: TextLabel.outboundApi,
          message: userMessage,
          timestamp: TextLabel.justNow,
          clientMessageId: uuid,
          status: "processing",
        },
      ]);
      setInput("");
      setIsLoading(false);
    }
  };

  const handleActionChange = (value: string | number) => {
    setSelectedAction(value.toString());
  };

  const handlePageChange = (page: number) => {
    setCurrentPage(page);

    if (context.crm && context.portal?.id) {
      getLogs(context?.portal?.id, context?.crm?.objectId, page, perPage);
    }
  };

  const handleSchedule = async (
    scheduledTime: string,
    timezone: string,
    modelId: string,
  ) => {
    const uuid = uuidv1();
    if (!input.trim()) return;
    setIsScheduleLoading(true);
    const userMessage = input;

    const { objectId } = context.crm;
    const portalId = context.portal.id;
    const email = context.user.email;
    const phoneNumber = selectedAction ?? contactInfo?.phone;

    const payload = buildPayload({
      portalId,
      objectId,
      objectType: getObjectType(),
      email,
      phoneNumber,
      message: userMessage,
      schedule: {
        time: scheduledTime,
        timezone,
      },
      from: selectedFromContact,
      clientMessageId: uuid,
    });
    try {
      await messageService.messageSend(payload);
      actions.addAlert({
        title: "Scheduled!",
        message: `Your message has been scheduled successfully to ${phoneNumber}.`,
        type: "success",
      });
    } catch (error) {
      console.error("Send error:", error);
    } finally {
      actions.closeOverlay(modelId);
      setInput("");
      setIsScheduleLoading(false);
      setTimeout(() => {
        setScheduledMessages((prev) => [
          ...prev,
          {
            direction: TextLabel.outboundApi,
            message: userMessage,
            timestamp: TextLabel.justNow,
            clientMessageId: uuid,
            status: "scheduled",
            schedule: {
              time: scheduledTime,
              timezone,
            },
            fromPhoneNumber: selectedFromContact,
            toPhoneNumber: phoneNumber,
          },
        ]);
      }, 1500);
    }
  };

  const handleCancel = async (messageId: string) => {
    if (!messageId) return;
    actions.closeOverlay("delete-user-modal");
    const payload = {
      messageId,
      origin: {
        isTimeLine: true,
      },
    };
    setScheduledMessages((prev) => prev.filter((msg) => msg.id !== messageId));
    console.log("Canceling message with payload:", payload);
    try {
      await messageService.cancelScheduleMessage(payload);
      actions.addAlert({
        title: "Cancelled",
        message: "The message schedule has been Cancelled successfully.",
        type: "success",
      });
    } catch (error) {
      console.error("Send error:", error);
    }
  };

  const handleGetAircallNumbersProperties = async () => {
    const response = await service.getAircallNumbersProperties({
      portalId: context.portal.id,
    });
    let fromContactOptions: any;
    if (typeof response?.data === "string") {
      console.log("Fetched Twilio numbers properties", response.data);
      fromContactOptions = [
        {
          label: response.data,
          value: response.data,
          name: response.data,
        },
      ];
    } else {
      console.log("Fetched Aircall numbers properties:", response.data);
      fromContactOptions = response?.data?.map((contact: any) => ({
        label: `${contact.digits} (${contact.name})`,
        value: contact.digits,
        name: contact.name,
      }));
    }
    setFromContact(fromContactOptions);
  };

  const handlefromContactChange = async (value: string) => {
    setSelectedFromContact(value);
  };

  const handleCloseOverlay = (id: string) => {
    actions.closeOverlay(id);
    setSelectedFromContact("");
  };

  const getTime = (timestamp?: string) => {
    if (!timestamp) return 0;

    if (timestamp === "Just now") {
      return Date.now();
    }

    const time = new Date(timestamp).getTime();
    return isNaN(time) ? 0 : time;
  };

  const mergeMessages = (
    local: ChatMessage[],
    server: ChatMessage[],
  ): ChatMessage[] => {
    const map = new Map<string, ChatMessage>();

    local.forEach((m) => {
      if (m.client_message_id) {
        map.set(m.client_message_id, m);
      }
    });

    server.forEach((m) => {
      if (m.client_message_id) map.set(m.client_message_id, m);
      else map.set(m?.["id"] as any, m);
    });
    return Array.from(map.values()).sort(
      (a, b) => getTime(a.timestamp) - getTime(b.timestamp),
    );
  };

  const fetchRecentMessages = () => {
    setIsRefreshLoading(true);
    fetchAndSetMessages();
  };

  const receiverName = (phoneNumber: string) => {
    const contact = contacts.find((c) => c.value === phoneNumber);
    return contact ? contact.label : phoneNumber;
  };

  return (
    <Tile compact>
      <Tabs
        defaultSelected={TABEVALUE.sms}
        variant={TextLabel.default}
        onSelectedChange={handleTabChange}
      >
        <Tab tabId={TABEVALUE.sms} title={TABEVALUE.sms}>
          <Flex justify={ALIGN.end}>
            <LoadingButton
              variant={variant.secondary}
              size="extra-small"
              loading={isRefreshLoading}
              onClick={fetchRecentMessages}
            >
              Refresh
            </LoadingButton>
          </Flex>
          <Select
            label={TextLabel.from}
            name={TextLabel.actions}
            placeholder={placeholder.chooseFrom}
            required
            options={fromContact}
            onChange={(value) => {
              handlefromContactChange(value as string);
            }}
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
          <Spacing />
          <Spacing />
          <MessageArea
            messages={messages}
            crmOwnerName={crmOwnerName}
            receiverName={receiverName}
          />
          <Spacing />
          <Spacing />
          <MessageInputBox
            input={input}
            setInput={setInput}
            isLoading={isLoading}
            handleSend={handleSend}
            placeholder={placeholder}
            messageError={messageError}
            setMessageError={setMessageError}
          />
        </Tab>
        <Tab tabId={TABEVALUE.schedule} title={TABEVALUE.schedule}>
          <Spacing />
          <Spacing />
          <ScheduleMessageInputBox
            input={input}
            setInput={setInput}
            isScheduleLoading={isScheduleLoading}
            placeholder={placeholder}
            handleSchedule={handleSchedule}
            handlefromContactChange={handlefromContactChange}
            fromContact={fromContact}
            handleActionChange={handleActionChange}
            contacts={contacts}
            selectedAction={selectedAction}
            handleCloseOverlay={handleCloseOverlay}
            selectedFromContact={selectedFromContact}
            messages={scheduledMessages}
            handleCancel={handleCancel}
            fetchRecentMessages={fetchRecentMessages}
            isRefreshLoading={isRefreshLoading}
          />
        </Tab>
        <Tab tabId={TABEVALUE.auditLog} title={TABEVALUE.auditLog}>
          <LogsTablePanelSection
            logs={messagesLogs}
            isLoading={isFetching}
            currentPage={currentPage}
            perPage={perPage}
            totalLogs={totalLogs}
            onPageChange={handlePageChange}
          />
        </Tab>
      </Tabs>
    </Tile>
  );
}
