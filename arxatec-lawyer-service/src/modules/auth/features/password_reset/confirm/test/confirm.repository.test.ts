import prisma from '../../../../../../config/prisma_client';
import { updatePassword } from '../data/confirm.repository';

jest.mock('../../../../../../config/prisma_client', () => ({
    __esModule: true,
    default: {
        users: {
            updateMany: jest.fn(),
        },
    },
}));

type UpdatePasswordArgs = {
    where: {
        email: string;
    };
    data: {
        password: string;
    };
};

type UpdatePasswordResult = {
    count: number;
};

const mockedUsersUpdateMany = prisma.users.updateMany as unknown as jest.MockedFunction<
    (args: UpdatePasswordArgs) => Promise<UpdatePasswordResult>
>;

describe('password_reset confirm.repository', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    describe('updatePassword', () => {
        it('actualiza la contraseña por email y retorna true cuando actualiza al menos un usuario', async () => {
            mockedUsersUpdateMany.mockResolvedValue({
                count: 1,
            });

            const result = await updatePassword('ada@example.com', 'hashed-password');

            expect(mockedUsersUpdateMany).toHaveBeenCalledTimes(1);
            expect(mockedUsersUpdateMany).toHaveBeenCalledWith({
                where: {
                    email: 'ada@example.com',
                },
                data: {
                    password: 'hashed-password',
                },
            });

            expect(result).toBe(true);
        });

        it('retorna false cuando no actualiza ningún usuario', async () => {
            mockedUsersUpdateMany.mockResolvedValue({
                count: 0,
            });

            const result = await updatePassword('missing@example.com', 'hashed-password');

            expect(mockedUsersUpdateMany).toHaveBeenCalledTimes(1);
            expect(mockedUsersUpdateMany).toHaveBeenCalledWith({
                where: {
                    email: 'missing@example.com',
                },
                data: {
                    password: 'hashed-password',
                },
            });

            expect(result).toBe(false);
        });

        it('propaga error cuando Prisma falla', async () => {
            mockedUsersUpdateMany.mockRejectedValue(new Error('update failed'));

            await expect(
                updatePassword('ada@example.com', 'hashed-password'),
            ).rejects.toThrow('update failed');
        });
    });
});