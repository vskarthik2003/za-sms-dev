import { ContactDropdownType, ContactInfo } from "../types/contactInfo";

function capitalize(word: string): string {
  return word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();
}

export function formatContact(contact: ContactInfo): ContactDropdownType {
  const firstName = capitalize(contact.firstname ?? "");
  const lastName = contact.lastname ? capitalize(contact.lastname) : "";

  const label = lastName ? `${firstName} ${lastName}` : firstName;

  return {
    value: contact.phone,
    label,
  };
}
