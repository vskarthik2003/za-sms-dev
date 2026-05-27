import React from "react";

// External libraries
import {
  Box,
  Flex,
  LoadingButton,
  TextArea,
} from "@hubspot/ui-extensions";

// Enums
import { ALIGN, GAP } from "../../enum/align";
import { ButtonSize, ButtonType, variant } from "../../enum/variants";
import { TextLabel } from "../../enum/textLable";

// Types
import { MessageInputBoxProps } from "../../types/messageTypes";

const MessageInputBox: React.FC<MessageInputBoxProps> = ({
  input,
  setInput,
  isLoading,
  handleSend,
  placeholder,
  setMessageError,
  messageError,
}) => {
  const handleSendSMS = ()=>{
    if(!input){
      setMessageError({message : true});
      return;
    };
    handleSend();
  }
  return (
    <Flex direction={ALIGN.COLUMN} gap={GAP.small}>
      <Box flex={"auto"}>
        <TextArea
          label=""
          name={TextLabel.message}
          value={input}
          onChange={(value) => {
            setInput(value);
            setMessageError((prev:any) => ({
              ...prev,
              message: false,
            }));
          }}
          placeholder={placeholder.typeMessage}
          rows={3}
          tooltip="Type your message here"
          maxLength={250}
          error={messageError.message}
          validationMessage={messageError.message ? "Message is required" : "This field allows a maximum of 250 characters"}
          readOnly={isLoading}
        />
      </Box>
      <Box flex={"auto"}>
        <Flex
          direction={ALIGN.row}
          align={ALIGN.end}
          justify={ALIGN.end}
          gap={GAP.small}
        >
          <LoadingButton
            variant={variant.primary}
            type={ButtonType.submit}
            loading={isLoading}
            size={ButtonSize.small}
            onClick={handleSendSMS}
          >
            {ButtonType.Send}
          </LoadingButton>
        </Flex>
      </Box>
    </Flex>
  );
};

export default MessageInputBox;
