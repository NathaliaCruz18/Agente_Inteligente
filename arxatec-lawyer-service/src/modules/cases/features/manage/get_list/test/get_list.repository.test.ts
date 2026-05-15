import prisma from '../../../../../../config/prisma_client';
import {
    CASE_CATEGORY,
    CASE_STATUS,
    CASE_URGENCY,
} from '../../../../../../types';
import {
    toPrismaCaseCategory,
    toPrismaCaseStatus,
    toPrismaCaseUrgency,
} from '../../../../../../infrastructure/mappers';

import {
    countCases,
    findCases,
} from '../data/get_list.repository';

jest.mock('../../../../../../config/prisma_client', () => ({
    __esModule: true,
    default: {
        cases: {
            count: jest.fn(),
            findMany: jest.fn(),
        },
    },
}));

jest.mock('../../../../../../infrastructure/mappers', () => ({
    toPrismaCaseCategory: jest.fn((value: unknown) => value),
    toPrismaCaseStatus: jest.fn((value: unknown) => value),
    toPrismaCaseUrgency: jest.fn((value: unknown) => value),
}));

const mockedPrisma = prisma as unknown as {
    cases: {
        count: jest.MockedFunction<(args: unknown) => Promise<number>>;
        findMany: jest.MockedFunction<(args: unknown) => Promise<unknown[]>>;
    };
};

const mockedToPrismaCaseCategory = jest.mocked(toPrismaCaseCategory);
const mockedToPrismaCaseStatus = jest.mocked(toPrismaCaseStatus);
const mockedToPrismaCaseUrgency = jest.mocked(toPrismaCaseUrgency);

const WORKSPACE_ID = '550e8400-e29b-41d4-a716-446655440002';
const CONTACT_ID = '550e8400-e29b-41d4-a716-446655440004';

describe('get_list.repository', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    describe('countCases', () => {
        it('cuenta casos activos por defecto cuando no se envían filtros', async () => {
            mockedPrisma.cases.count.mockResolvedValue(3);

            const result = await countCases(WORKSPACE_ID, {});

            expect(result).toBe(3);

            expect(mockedPrisma.cases.count).toHaveBeenCalledTimes(1);
            expect(mockedPrisma.cases.count).toHaveBeenCalledWith({
                where: {
                    archived: false,
                    workspace_id: WORKSPACE_ID,
                },
            });

            expect(mockedToPrismaCaseCategory).not.toHaveBeenCalled();
            expect(mockedToPrismaCaseStatus).not.toHaveBeenCalled();
            expect(mockedToPrismaCaseUrgency).not.toHaveBeenCalled();
        });

        it('cuenta casos usando todos los filtros disponibles', async () => {
            mockedPrisma.cases.count.mockResolvedValue(1);

            const result = await countCases(WORKSPACE_ID, {
                search: 'contrato',
                category: CASE_CATEGORY.CIVIL,
                status: CASE_STATUS.IN_PROGRESS,
                urgency: CASE_URGENCY.MEDIUM,
                contact_id: CONTACT_ID,
                archivedOnly: true,
            });

            expect(result).toBe(1);

            expect(mockedToPrismaCaseCategory).toHaveBeenCalledTimes(1);
            expect(mockedToPrismaCaseCategory).toHaveBeenCalledWith(CASE_CATEGORY.CIVIL);

            expect(mockedToPrismaCaseStatus).toHaveBeenCalledTimes(1);
            expect(mockedToPrismaCaseStatus).toHaveBeenCalledWith(CASE_STATUS.IN_PROGRESS);

            expect(mockedToPrismaCaseUrgency).toHaveBeenCalledTimes(1);
            expect(mockedToPrismaCaseUrgency).toHaveBeenCalledWith(CASE_URGENCY.MEDIUM);

            expect(mockedPrisma.cases.count).toHaveBeenCalledTimes(1);
            expect(mockedPrisma.cases.count).toHaveBeenCalledWith({
                where: {
                    archived: true,
                    workspace_id: WORKSPACE_ID,
                    title: {
                        contains: 'contrato',
                        mode: 'insensitive',
                    },
                    category: CASE_CATEGORY.CIVIL,
                    status: CASE_STATUS.IN_PROGRESS,
                    urgency: CASE_URGENCY.MEDIUM,
                    contact_id: CONTACT_ID,
                },
            });
        });
    });

    describe('findCases', () => {
        it('busca casos con paginación, orden descendente y select mínimo', async () => {
            mockedPrisma.cases.findMany.mockResolvedValue([]);

            const result = await findCases(WORKSPACE_ID, 10, 20, {
                search: 'laboral',
                category: CASE_CATEGORY.CIVIL,
                status: CASE_STATUS.IN_PROGRESS,
                urgency: CASE_URGENCY.MEDIUM,
                contact_id: CONTACT_ID,
                archivedOnly: false,
            });

            expect(result).toEqual([]);

            expect(mockedPrisma.cases.findMany).toHaveBeenCalledTimes(1);
            expect(mockedPrisma.cases.findMany).toHaveBeenCalledWith({
                where: {
                    archived: false,
                    workspace_id: WORKSPACE_ID,
                    title: {
                        contains: 'laboral',
                        mode: 'insensitive',
                    },
                    category: CASE_CATEGORY.CIVIL,
                    status: CASE_STATUS.IN_PROGRESS,
                    urgency: CASE_URGENCY.MEDIUM,
                    contact_id: CONTACT_ID,
                },
                orderBy: {
                    created_at: 'desc',
                },
                select: {
                    id: true,
                    title: true,
                    status: true,
                    category: true,
                    created_at: true,
                    urgency: true,
                    description: true,
                    created_by_user_id: true,
                    contact_id: true,
                    reference_code: true,
                    created_by: {
                        select: {
                            user: {
                                select: {
                                    first_name: true,
                                    last_name: true,
                                    profile_image: true,
                                },
                            },
                        },
                    },
                },
                skip: 10,
                take: 20,
            });
        });
    });
});