import prisma from '../../../../../../config/prisma_client';

export async function getEventsByCase(case_id: string) {
  return prisma.calendar_events.findMany({
    where: {
      case_id,
    },
    select: {
      title: true,
      description: true,
      start_date: true,
      end_date: true,
      location: true,
    },
  });
}

export async function getNotesByCase(case_id: string) {
  return prisma.notes.findMany({
    where: {
      case_id,
    },
    select: {
      title: true,
      content: true,
    },
  });
}

export async function getTasksByCase(case_id: string) {
  return prisma.tasks.findMany({
    where: {
      case_id,
    },
    select: {
      title: true,
      description: true,
    },
  });
}

export async function getClientByCase(case_id: string) {
  return prisma.cases.findFirst({
    where: {
      id: case_id,
    },
    select: {
      contact: {
        select: {
          full_name: true,
          email: true,
          phone: true,
          dni: true,
        },
      },
    },
  });
}

export async function getUserDetails(user_id: string) {
  return prisma.users.findMany({
    where: {
      id: user_id,
    },
    select: {
      first_name: true,
      last_name: true,
      email: true,
      phone: true,
      user_details: {
        select: {
          gender: true,
          specialty: true,
          experience: true,
          biography: true,
          linkedin: true,
          address: true,
        },
      },
    },
  });
}

export async function getCaseDetails(case_id: string) {
  return prisma.cases.findFirst({
    where: {
      id: case_id,
    },
    select: {
      title: true,
      description: true,
      urgency: true,
      category: true,
      status: true,
      reference_code: true,
      created_at: true,
    },
  });
}