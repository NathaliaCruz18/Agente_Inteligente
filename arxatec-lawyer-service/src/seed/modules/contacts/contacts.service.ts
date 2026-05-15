import { createMultipleContacts } from './contacts.repository';
import { CONTACTS } from './contacts.constants';

export async function seedContacts(workspaceId: string) {
  const contactsData = CONTACTS.map((contact) => ({
    workspace_id: workspaceId,
    full_name: contact.full_name,
    email: contact.email,
    phone: contact.phone,
    dni: contact.dni,
  }));

  return createMultipleContacts(contactsData);
}
