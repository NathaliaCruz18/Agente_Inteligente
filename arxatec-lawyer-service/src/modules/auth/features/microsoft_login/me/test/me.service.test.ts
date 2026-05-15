import { meService } from '../presentation/me.service';
import { getUserById } from '../data/me.repository';
import { USER_STATUS } from '../../../../../../types';

jest.mock('../data/me.repository', () => ({
    getUserById: jest.fn(),
}));

const mockedGetUserById = getUserById as jest.MockedFunction<typeof getUserById>;

describe('meService', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('retorna el usuario obtenido desde el repository', async () => {
        const user = {
            id: 'user-1',
            first_name: 'Ada',
            last_name: 'Lovelace',
            email: 'ada@example.com',
            phone: null,
            profile_image: null,
            birth_date: null,
            gender: null,
            status: USER_STATUS.ACTIVE,
            creation_timestamp: new Date('2026-01-01T00:00:00.000Z'),
            onboarding_completed: true,
        };

        mockedGetUserById.mockResolvedValue(user);

        const result = await meService('user-1');

        expect(mockedGetUserById).toHaveBeenCalledWith('user-1');
        expect(result).toEqual(user);
    });
});