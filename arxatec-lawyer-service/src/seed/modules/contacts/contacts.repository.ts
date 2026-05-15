import prisma from '../../../config/prisma_client';

interface CreateContactData {
  workspace_id: string;
  full_name: string;
  email?: string | null;
  phone?: string | null;
  dni?: string | null;
  profile_image?: string;
}

export async function createContact(data: CreateContactData) {
  return prisma.contacts.create({
    data: {
      workspace_id: data.workspace_id,
      full_name: data.full_name,
      email: data.email ?? null,
      phone: data.phone ?? null,
      dni: data.dni ?? null,
      profile_image: data.profile_image,
    },
  });
}

export async function createMultipleContacts(contactsData: CreateContactData[]) {
  const createdContacts = [];

  for (const contactData of contactsData) {
    const contact = await createContact(contactData);
    createdContacts.push(contact);
  }

  return createdContacts;
}

export async function getContactsByWorkspaceId(workspaceId: string) {
  return prisma.contacts.findMany({
    where: {
      workspace_id: workspaceId,
    },
  });
}
