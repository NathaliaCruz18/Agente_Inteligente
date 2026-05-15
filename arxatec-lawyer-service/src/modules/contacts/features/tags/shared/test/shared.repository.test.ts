import prisma from '../../../../../../config/prisma_client';
import { CONTACTS_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import { AppError } from '../../../../../../utils';
import {
    assertContactTagIdsForWorkspace,
    countTagsInWorkspace,
} from '../data/validate_tags.repository';

jest.mock('../../../../../../config/prisma_client', () => ({
    __esModule: true,
    default: {
        contact_tags: {
            count: jest.fn(),
        },
    },
}));

type CountMock = (args: unknown) => Promise<number>;

const mockedCount = prisma.contact_tags.count as unknown as jest.MockedFunction<CountMock>;

const WORKSPACE_ID = '550e8400-e29b-41d4-a716-446655440000';
const TAG_ID_ONE = '660e8400-e29b-41d4-a716-446655440000';
const TAG_ID_TWO = '770e8400-e29b-41d4-a716-446655440000';

describe('contact tags shared repository', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    describe('countTagsInWorkspace', () => {
        it('retorna 0 y no consulta Prisma cuando tagIds está vacío', async () => {
            const result = await countTagsInWorkspace(WORKSPACE_ID, []);

            expect(result).toBe(0);
            expect(mockedCount).not.toHaveBeenCalled();
        });

        it('cuenta tags por workspace_id e ids', async () => {
            mockedCount.mockResolvedValue(2);

            const result = await countTagsInWorkspace(WORKSPACE_ID, [TAG_ID_ONE, TAG_ID_TWO]);

            expect(mockedCount).toHaveBeenCalledTimes(1);
            expect(mockedCount).toHaveBeenCalledWith({
                where: {
                    workspace_id: WORKSPACE_ID,
                    id: {
                        in: [TAG_ID_ONE, TAG_ID_TWO],
                    },
                },
            });
            expect(result).toBe(2);
        });
    });

    describe('assertContactTagIdsForWorkspace', () => {
        it('no consulta Prisma cuando tagIds está vacío', async () => {
            await expect(assertContactTagIdsForWorkspace(WORKSPACE_ID, [])).resolves.toBeUndefined();

            expect(mockedCount).not.toHaveBeenCalled();
        });

        it('no lanza error cuando todos los tags pertenecen al workspace', async () => {
            mockedCount.mockResolvedValue(2);

            await expect(
                assertContactTagIdsForWorkspace(WORKSPACE_ID, [TAG_ID_ONE, TAG_ID_TWO]),
            ).resolves.toBeUndefined();

            expect(mockedCount).toHaveBeenCalledTimes(1);
            expect(mockedCount).toHaveBeenCalledWith({
                where: {
                    workspace_id: WORKSPACE_ID,
                    id: {
                        in: [TAG_ID_ONE, TAG_ID_TWO],
                    },
                },
            });
        });

        it('lanza AppError 400 cuando algún tag no pertenece al workspace o no existe', async () => {
            mockedCount.mockResolvedValue(1);

            let capturedError: unknown;

            try {
                await assertContactTagIdsForWorkspace(WORKSPACE_ID, [TAG_ID_ONE, TAG_ID_TWO]);
            } catch (error) {
                capturedError = error;
            }

            expect(capturedError).toBeInstanceOf(AppError);
            expect(capturedError).toMatchObject({
                message: CONTACTS_MESSAGES.CONTACT_TAGS_INVALID_IDS_ERROR,
                statusCode: HttpStatusCodes.BAD_REQUEST.code,
            });
        });
    });
});