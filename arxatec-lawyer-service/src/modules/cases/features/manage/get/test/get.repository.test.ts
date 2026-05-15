import prisma from '../../../../../../config/prisma_client';
import { getCaseById } from '../data/get.repository';

jest.mock('../../../../../../config/prisma_client', () => ({
    __esModule: true,
    default: {
        cases: {
            findFirst: jest.fn(),
        },
    },
}));

const mockedPrisma = jest.mocked(prisma);

const WORKSPACE_ID = '550e8400-e29b-41d4-a716-446655440002';
const CASE_ID = '550e8400-e29b-41d4-a716-446655440001';
const REFERENCE_CODE = 'CASE-2026-001';

describe('getCaseById', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('busca por id o reference_code cuando el parámetro tiene longitud de UUID', async () => {
        mockedPrisma.cases.findFirst.mockResolvedValue(null);

        await getCaseById(CASE_ID, WORKSPACE_ID);

        expect(mockedPrisma.cases.findFirst).toHaveBeenCalledTimes(1);
        expect(mockedPrisma.cases.findFirst).toHaveBeenCalledWith({
            where: {
                workspace_id: WORKSPACE_ID,
                OR: [{ id: CASE_ID }, { reference_code: CASE_ID }],
            },
            select: {
                id: true,
                title: true,
                description: true,
                category: true,
                status: true,
                urgency: true,
                created_by_user_id: true,
                contact_id: true,
                created_at: true,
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
                folders: {
                    where: {
                        parent_id: null,
                    },
                    select: {
                        id: true,
                    },
                },
            },
        });
    });

    it('busca solo por reference_code cuando el parámetro no tiene longitud de UUID', async () => {
        mockedPrisma.cases.findFirst.mockResolvedValue(null);

        await getCaseById(REFERENCE_CODE, WORKSPACE_ID);

        expect(mockedPrisma.cases.findFirst).toHaveBeenCalledTimes(1);
        expect(mockedPrisma.cases.findFirst).toHaveBeenCalledWith({
            where: {
                workspace_id: WORKSPACE_ID,
                reference_code: REFERENCE_CODE,
            },
            select: {
                id: true,
                title: true,
                description: true,
                category: true,
                status: true,
                urgency: true,
                created_by_user_id: true,
                contact_id: true,
                created_at: true,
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
                folders: {
                    where: {
                        parent_id: null,
                    },
                    select: {
                        id: true,
                    },
                },
            },
        });
    });
});