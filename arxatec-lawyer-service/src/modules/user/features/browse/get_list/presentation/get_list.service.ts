import { Pagination } from '../../../../../../utils';
import { GetListRequest, GetListResponse, LawyerListItem } from '../domain/get_list.payload';
import { countLawyers, findLawyers } from '../data/get_list.repository';

export async function getListService(request: GetListRequest): Promise<GetListResponse> {
  const { page, limit, skip } = Pagination.getPaginationParams(request);
  const filters = { ...(request.search && { search: request.search }) };

  const [total, rows] = await Promise.all([
    countLawyers(filters),
    findLawyers(filters, skip, limit),
  ]);

  const lawyers: LawyerListItem[] = rows.map((lawyer): LawyerListItem => {
    const locations = lawyer.user_details?.locations
      ? [
          {
            latitude: lawyer.user_details.locations.latitude,
            longitude: lawyer.user_details.locations.longitude,
            address: lawyer.user_details.locations.full_address ?? '',
          },
        ]
      : [];

    return {
      id: lawyer.id,
      first_name: lawyer.first_name,
      last_name: lawyer.last_name,
      email: lawyer.email,
      phone: lawyer.phone,
      profile_image: lawyer.profile_image,
      speciality: lawyer.user_details?.specialty ?? null,
      experience: lawyer.user_details?.experience ?? null,
      biography: lawyer.user_details?.biography ?? null,
      linkedin: lawyer.user_details?.linkedin ?? null,
      locations,
    };
  });

  const pagination = Pagination.buildPaginationMeta(total, page, limit);
  return { lawyers, pagination };
}
