import prisma from '../../../../../../config/prisma_client';
import { CASE_CATEGORY, CASE_STATUS, CASE_URGENCY } from '../../../../../../types';
import {
    toPrismaCaseCategory,
    toPrismaCaseStatus,
    toPrismaCaseUrgency,
} from '../../../../../../infrastructure/mappers';
import { getCaseById, lawyerOwnsContact, updateCase } from '../data/update.repository';
import type { UpdateRequest } from '../domain/update.payload';

jest.mock('../../../../../../config/prisma_client', () => ({
    __esModule: true,
    default: {
        cases: {
            findFirst: jest.fn(),
        },
        contacts: {
            findFirst: jest.fn(),
        },
        $transaction: jest.fn(),
    },
}));

jest.mock('../../../../../../infrastructure/mappers', () => ({
    toPrismaCaseCategory: jest.fn((value: unknown) => value),
    toPrismaCaseStatus: jest.fn((value: unknown) => value),
    toPrismaCaseUrgency: jest.fn((value: unknown) => value),
}));

type TxMock = {
    cases: {
        update: jest.Mock<Promise<unknown>, [unknown]>;
    };
};

type PrismaMock = {
    cases: {
        findFirst: jest.Mock<Promise<unknown>, [unknown]>;
    };
    contacts: {
        findFirst: jest.Mock<Promise<unknown>, [unknown]>;
    };
    $transaction: jest.Mock<Promise<unknown>, [(tx: TxMock) => Promise<unknown>]>;
};

const mockedPrisma = prisma as unknown as PrismaMock;

const mockedToPrismaCaseCategory = jest.mocked(toPrismaCaseCategory);
const mockedToPrismaCaseStatus = jest.mocked(toPrismaCaseStatus);
const mockedToPrismaCaseUrgency = jest.mocked(toPrismaCaseUrgency);

const CASE_ID = '550e8400-e29b-41d4-a716-446655440001';
const WORKSPACE_ID = '550e8400-e29b-41d4-a716-446655440002';
const CONTACT_ID = '550e8400-e29b-41d4-a716-446655440003';

describe('update.repository', () => {
    const tx: TxMock = {
        cases: {
            update: jest.fn(),
        },
    };

    beforeEach(() => {
        jest.clearAllMocks();

        tx.cases.update.mockResolvedValue({
            id: CASE_ID,
        });

        mockedPrisma.$transaction.mockImplementation(async (callback) => callback(tx));
    });

    describe('getCaseById', () => {
        it('busca el caso por id y workspace_id con select mínimo', async () => {
            mockedPrisma.cases.findFirst.mockResolvedValue({
                id: CASE_ID,
                category: CASE_CATEGORY.CIVIL,
                archived: false,
                created_by_user_id: '550e8400-e29b-41d4-a716-446655440004',
                contact_id: CONTACT_ID,
            });

            await getCaseById(CASE_ID, WORKSPACE_ID);

            expect(mockedPrisma.cases.findFirst).toHaveBeenCalledTimes(1);
            expect(mockedPrisma.cases.findFirst).toHaveBeenCalledWith({
                where: {
                    id: CASE_ID,
                    workspace_id: WORKSPACE_ID,
                },
                select: {
                    id: true,
                    category: true,
                    archived: true,
                    created_by_user_id: true,
                    contact_id: true,
                },
            });
        });
    });

    describe('lawyerOwnsContact', () => {
        it('busca un contacto activo dentro del workspace', async () => {
            mockedPrisma.contacts.findFirst.mockResolvedValue({
                id: CONTACT_ID,
            });

            await lawyerOwnsContact(CONTACT_ID, WORKSPACE_ID);

            expect(mockedPrisma.contacts.findFirst).toHaveBeenCalledTimes(1);
            expect(mockedPrisma.contacts.findFirst).toHaveBeenCalledWith({
                where: {
                    id: CONTACT_ID,
                    workspace_id: WORKSPACE_ID,
                    archived: false,
                },
            });
        });
    });

    describe('updateCase', () => {
        it('actualiza únicamente los campos enviados y conecta contacto cuando contact_id es string', async () => {
            const request: UpdateRequest = {
                title: 'Nuevo título válido',
                description: 'Nueva descripción suficientemente larga.',
                category: CASE_CATEGORY.CIVIL,
                urgency: CASE_URGENCY.MEDIUM,
                status: CASE_STATUS.IN_PROGRESS,
                reference_code: 'CASE-2026-001',
                contact_id: CONTACT_ID,
            };

            await updateCase(CASE_ID, request);

            expect(mockedPrisma.$transaction).toHaveBeenCalledTimes(1);

            expect(mockedToPrismaCaseCategory).toHaveBeenCalledWith(CASE_CATEGORY.CIVIL);
            expect(mockedToPrismaCaseUrgency).toHaveBeenCalledWith(CASE_URGENCY.MEDIUM);
            expect(mockedToPrismaCaseStatus).toHaveBeenCalledWith(CASE_STATUS.IN_PROGRESS);

            expect(tx.cases.update).toHaveBeenCalledTimes(1);
            expect(tx.cases.update).toHaveBeenCalledWith({
                where: { id: CASE_ID },
                data: {
                    title: 'Nuevo título válido',
                    description: 'Nueva descripción suficientemente larga.',
                    category: CASE_CATEGORY.CIVIL,
                    urgency: CASE_URGENCY.MEDIUM,
                    status: CASE_STATUS.IN_PROGRESS,
                    reference_code: 'CASE-2026-001',
                    contact: {
                        connect: {
                            id: CONTACT_ID,
                        },
                    },
                },
            });
        });

        it('desconecta contacto cuando contact_id es null', async () => {
            const request: UpdateRequest = {
                contact_id: null,
            };

            await updateCase(CASE_ID, request);

            expect(tx.cases.update).toHaveBeenCalledTimes(1);
            expect(tx.cases.update).toHaveBeenCalledWith({
                where: { id: CASE_ID },
                data: {
                    contact: {
                        disconnect: true,
                    },
                },
            });
        });

        it('no incluye campos undefined en el updateData', async () => {
            const request: UpdateRequest = {
                title: 'Nuevo título válido',
            };

            await updateCase(CASE_ID, request);

            expect(tx.cases.update).toHaveBeenCalledTimes(1);
            expect(tx.cases.update).toHaveBeenCalledWith({
                where: { id: CASE_ID },
                data: {
                    title: 'Nuevo título válido',
                },
            });

            expect(mockedToPrismaCaseCategory).not.toHaveBeenCalled();
            expect(mockedToPrismaCaseUrgency).not.toHaveBeenCalled();
            expect(mockedToPrismaCaseStatus).not.toHaveBeenCalled();
        });
    });
});