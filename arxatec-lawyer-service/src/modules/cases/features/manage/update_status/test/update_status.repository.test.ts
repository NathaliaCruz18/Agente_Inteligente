import prisma from '../../../../../../config/prisma_client';
import { CASE_STATUS } from '../../../../../../types';
import { findCaseById, updateStatus } from '../data/update_status.repository';

jest.mock('../../../../../../config/prisma_client', () => ({
    __esModule: true,
    default: {
        cases: {
            findFirst: jest.fn(),
            update: jest.fn(),
        },
    },
}));

type PrismaMock = {
    cases: {
        findFirst: jest.Mock<Promise<unknown>, [unknown]>;
        update: jest.Mock<Promise<unknown>, [unknown]>;
    };
};

const mockedPrisma = prisma as unknown as PrismaMock;

const CASE_ID = '550e8400-e29b-41d4-a716-446655440001';
const WORKSPACE_ID = '550e8400-e29b-41d4-a716-446655440002';

describe('update_status.repository', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    describe('findCaseById', () => {
        it('busca el caso por id y workspace_id con select mínimo', async () => {
            mockedPrisma.cases.findFirst.mockResolvedValue({
                id: CASE_ID,
                status: CASE_STATUS.IN_PROGRESS,
                archived: false,
                created_by_user_id: '550e8400-e29b-41d4-a716-446655440003',
            });

            const result = await findCaseById(CASE_ID, WORKSPACE_ID);

            expect(result).toEqual({
                id: CASE_ID,
                status: CASE_STATUS.IN_PROGRESS,
                archived: false,
                created_by_user_id: '550e8400-e29b-41d4-a716-446655440003',
            });

            expect(mockedPrisma.cases.findFirst).toHaveBeenCalledTimes(1);
            expect(mockedPrisma.cases.findFirst).toHaveBeenCalledWith({
                where: {
                    id: CASE_ID,
                    workspace_id: WORKSPACE_ID,
                },
                select: {
                    id: true,
                    status: true,
                    archived: true,
                    created_by_user_id: true,
                },
            });
        });
    });

    describe('updateStatus', () => {
        it('actualiza únicamente el status del caso', async () => {
            mockedPrisma.cases.update.mockResolvedValue({
                id: CASE_ID,
                status: CASE_STATUS.CLOSED,
            });

            const result = await updateStatus({
                caseId: CASE_ID,
                newStatus: CASE_STATUS.CLOSED,
            });

            expect(result).toEqual({
                id: CASE_ID,
                status: CASE_STATUS.CLOSED,
            });

            expect(mockedPrisma.cases.update).toHaveBeenCalledTimes(1);
            expect(mockedPrisma.cases.update).toHaveBeenCalledWith({
                where: {
                    id: CASE_ID,
                },
                data: {
                    status: CASE_STATUS.CLOSED,
                },
            });
        });
    });
});