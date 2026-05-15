import prisma from '../../../config/prisma_client';
import { hashPassword } from '../../shared/helpers';
import { UserStatus, UserGender } from '../../../types';

interface CreateLawyerUserData {
  first_name: string;
  last_name: string;
  email: string;
  password: string;
  phone?: string;
  status: UserStatus;

  user_details?: {
    gender?: UserGender;
    birth_date?: Date;
    dni?: string;
    license_number?: string;
    specialty?: string;
    experience?: number;
    biography?: string;
    linkedin?: string;
    address?: string;
    location?: {
      country: string;
      state: string;
      city: string;
      latitude: number;
      longitude: number;
      full_address?: string;
      postal_code?: string;
    };
  };
}

export async function createLawyerUser(data: CreateLawyerUserData) {
  const existingUser = await prisma.users.findUnique({
    where: { email: data.email },
    include: {
      user_details: {
        include: {
          locations: true,
          preference: true,
        },
      },
    },
  });

  if (existingUser) {
    return existingUser;
  }

  const hashedPassword = await hashPassword(data.password);

  return prisma.users.create({
    data: {
      first_name: data.first_name,
      last_name: data.last_name,
      email: data.email,
      password: hashedPassword,
      phone: data.phone,
      status: data.status as 'active' | 'suspended' | 'pending',
      ...(data.user_details && {
        user_details: {
          create: {
            gender: data.user_details.gender as 'male' | 'female' | 'unspecified' | undefined,
            birth_date: data.user_details.birth_date,
            dni: data.user_details.dni,
            license_number: data.user_details.license_number,
            specialty: data.user_details.specialty,
            experience: data.user_details.experience,
            biography: data.user_details.biography,
            linkedin: data.user_details.linkedin,
            address: data.user_details.address,
            ...(data.user_details.location && {
              locations: {
                create: {
                  country: data.user_details.location.country,
                  state: data.user_details.location.state,
                  city: data.user_details.location.city,
                  latitude: data.user_details.location.latitude,
                  longitude: data.user_details.location.longitude,
                  full_address: data.user_details.location.full_address,
                  postal_code: data.user_details.location.postal_code,
                },
              },
            }),
            preference: {
              create: {
                country: 'PE',
                theme: 'system',
                timezone: 'America/Lima',
              },
            },
          },
        },
      }),
    },
    include: {
      user_details: {
        include: {
          locations: true,
          preference: true,
        },
      },
    },
  });
}

export async function createMultipleLawyerUsers(usersData: CreateLawyerUserData[]) {
  const createdUsers = [];

  for (const userData of usersData) {
    try {
      const user = await createLawyerUser(userData);
      createdUsers.push(user);
    } catch {
      // Error creating user - continue with next user
    }
  }

  return createdUsers;
}
