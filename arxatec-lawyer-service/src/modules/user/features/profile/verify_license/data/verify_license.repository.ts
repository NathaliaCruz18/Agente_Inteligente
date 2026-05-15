import prisma from '../../../../../../config/prisma_client';

export const findLicenseById = async (userId: string) => {
  const lawyerDetails = await prisma.user_details.findUnique({
    where: { user_id: userId },
    select: { license_number: true },
  });
  return lawyerDetails;
};
