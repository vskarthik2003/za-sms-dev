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
      {messages?.map((msg, idx, msgs) => {
        const isOutbound = msg.direction === TextLabel.outboundApi;
        return (
          <Flex
            direction="column"
            key={idx}
            justify={isOutbound ? ALIGN.end : ALIGN.start}
            align={isOutbound ? ALIGN.end : ALIGN.start}
            wrap={ALIGN.WRAP}
          >
            <Spacing />
            <Spacing />

            {/* Date separator */}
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
            {/* {Version 01} */}
            {/* Name + Time row — aligned per direction */}
            {/* <Flex
              gap="extra-small"
              align={ALIGN.center}
              justify={isOutbound ? ALIGN.end : ALIGN.start}
            >
              <Box flex="none">
                <Text inline format={{ fontWeight: "bold" }}>
                  {isOutbound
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
                {msg.status === "processing" && (
                  <Icon name="recentlySelected" />
                )}
              </Flex>
            </Flex>
            <Spacing />
            <Flex justify={ALIGN.start}>
              <Text inline>{msg.message}</Text>
            </Flex> */}

            {/* Version 02 */}
            {/* Name + Time row — full width so justify works */}
            <Flex direction="row" justify="start">
              <Box flex={1}>
                <Flex
                  gap="extra-small"
                  align={ALIGN.center}
                  justify={isOutbound ? ALIGN.end : ALIGN.start}
                >
                  <Text inline format={{ fontWeight: "bold" }}>
                    {isOutbound
                      ? crmOwnerName
                      : receiverName?.(msg?.fromPhoneNumber as string) ||
                        msg?.fromPhoneNumber}
                  </Text>
                  <Text variant={variant.microcopy}>
                    {formatTime(msg?.timestamp, {
                      timeOnly: true,
                      hour12: true,
                      showYear: true,
                    })}
                  </Text>
                  {msg.status === "processing" && (
                    <Icon name="recentlySelected" />
                  )}
                </Flex>
              </Box>
            </Flex>

            <Flex direction="row" justify="start">
              <Box flex={1}>
                <Flex justify={isOutbound ? ALIGN.end : ALIGN.start}>
                  <Text inline>{msg.message}</Text>
                </Flex>
              </Box>
            </Flex>

            {/* version - 03 */}

            <Spacing />
            <Spacing />
            <Spacing />
          </Flex>
        );
      })}
    </Box>
  );
};

export default MessageArea;
