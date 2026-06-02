// External libraries
import React from "react";
import { Box, Flex, Icon, Tag, Text } from "@hubspot/ui-extensions";

// Internal components
import Spacing from "../spacing";

// Internal enums and types
import { ALIGN } from "../../enum/align";
import { MessageAreaProps } from "../../enum/contactList";
import { TextLabel } from "../../enum/textLable";
import { variant } from "../../enum/variants";

// Internal services
import { formatTime, isSameDate } from "../../services/formatDate";

const MessageArea: React.FC<MessageAreaProps> = ({
  messages,
  crmOwnerName,
  receiverName,
}) => {
  return (
    <Box>
      {messages?.map((msg, idx, msgs) => (
        <Flex
          direction="column"
          key={idx}
          // justify={
          //   msg.direction === TextLabel.outboundApi ? ALIGN.end : ALIGN.start
          // }
          // align={
          //   msg.direction === TextLabel.outboundApi ? ALIGN.end : ALIGN.start
          // }
          wrap={ALIGN.WRAP}
        >
          <Spacing />
          <Spacing />
          <Flex justify="center">
            {msg.timestamp !== TextLabel.justNow && (
              <>
                {idx === 0 && (
                  <Tag>
                    {formatTime(msg.timestamp, {
                      showDay: true,
                      showDate: true,
                      showYear: true,
                    })}
                  </Tag>
                )}
                {idx > 0 &&
                  !isSameDate(msgs[idx - 1].timestamp, msg.timestamp) && (
                    <Tag>
                      {formatTime(msg.timestamp, {
                        showDay: true,
                        showDate: true,
                        showYear: true,
                      })}
                    </Tag>
                  )}
              </>
            )}
          </Flex>
          <Spacing />
          {/* <Text inline>{msg?.from_phone_number}</Text> */}
          {/* <Text inline>{msg?.fromPhoneNumber}</Text> */}
          {/* <Flex gap="extra-small" align={ALIGN.center}>
            <Text inline format={{ fontWeight: "bold" }}>
              {msg?.direction === TextLabel.outboundApi
                ? crmOwnerName
                : receiverName?.(msg?.fromPhoneNumber as string) ||
                  msg?.fromPhoneNumber}
            </Text>
            <Flex
              gap="extra-small"
              align={ALIGN.center}
              // justify={
              //   msg.direction === TextLabel.outboundApi ? ALIGN.end : ALIGN.start
              // }
            >
              <Text variant={variant.microcopy}>
                {formatTime(msg?.timestamp, {
                  timeOnly: true,
                  hour12: true,
                  showYear: true,
                })}
              </Text>
              {msg.status === "processing" && (
                <Icon name="recentlySelected"></Icon>
              )}
            </Flex>
          </Flex> */}
          <Flex gap="extra-small" align={ALIGN.center}>
            <Box flex="none">
              <Text inline format={{ fontWeight: "bold" }}>
                {msg?.direction === TextLabel.outboundApi
                  ? crmOwnerName
                  : receiverName?.(msg?.fromPhoneNumber as string) ||
                    msg?.fromPhoneNumber}
              </Text>
            </Box>
            <Flex gap="extra-small" align={ALIGN.center}>
              <Text variant={variant.microcopy}>
                {formatTime(msg?.timestamp, {
                  timeOnly: true,
                  hour12: true,
                  showYear: true,
                })}
              </Text>
              {msg.status === "processing" && <Icon name="recentlySelected" />}
            </Flex>
          </Flex>
          <Spacing />
          <Box>
            {/* <Tag
              variant={
                msg.direction === TextLabel.outboundApi
                  ? TextLabel.default
                  : TextLabel.success
              }
              inline
            > */}
            <Text inline>{msg.message}</Text>
            {/* </Tag> */}
          </Box>
          <Spacing />
          <Spacing />
          {/* <Flex
            gap="extra-small"
            align={ALIGN.center}
            // justify={
            //   msg.direction === TextLabel.outboundApi ? ALIGN.end : ALIGN.start
            // }
          >
            <Text variant={variant.microcopy}>
              {formatTime(msg?.timestamp, {
                timeOnly: true,
                hour12: true,
                showYear: true,
              })}
            </Text>
            {msg.status === "processing" && (
              <Icon name="recentlySelected"></Icon>
            )}
          </Flex> */}
        </Flex>
      ))}
    </Box>
  );
};

export default MessageArea;
