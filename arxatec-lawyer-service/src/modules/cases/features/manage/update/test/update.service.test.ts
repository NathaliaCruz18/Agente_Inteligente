import {
    CASES_MANAGE_MESSAGES,
    CASES_SHARED_MESSAGES,
    HttpStatusCodes,
} from '../../../../../../constants';
import { CASE_CATEGORY, CASE_STATUS, CASE_URGENCY } from '../../../../../../types';
import { AppError } from '../../../../../../utils';
import { getCaseById, lawyerOwnsContact, updateCase } from '../data/update.repository';
import { updateService } from '../presentation/update.service';
import type { UpdateRequest } from '../domain/update.payload';

jest.mock('../../../../../../utils', () => {
    class MockAppError extends Error {
        statusCode: number;

        constructor(message: string, statusCode: number) {
            super(message);
            this.statusCode = statusCode;
        }
    }

    return {
        AppError: MockAppError,
    };
});

jest.mock('../data/update.repository', () => ({
    getCaseById: jest.fn(),
    lawyerOwnsContact: jest.fn(),
    updateCase: jest.fn(),
}));

type CaseRow = {
    id: string;
    category: typeof CASE_CATEGORY[keyof typeof CASE_CATEGORY];
    archived: boolean;
    created_by_user_id: string;
    contact_id: string | null;
};

type ContactRow = {
    id: string;
};

const mockedGetCaseById = getCaseById as unknown as jest.MockedFunction<
    (caseId: string, workspaceId: string) => Promise<CaseRow | null>
>;

const mockedLawyerOwnsContact = lawyerOwnsContact as unknown as jest.MockedFunction<
    (contactId: string, workspaceId: string) => Promise<ContactRow | null>
>;

const mockedUpdateCase = updateCase as unknown as jest.MockedFunction<
    (caseId: string, updatesCase: UpdateRequest) => Promise<unknown>
>;

const CASE_ID = '550e8400-e29b-41d4-a716-446655440001';
const WORKSPACE_ID = '550e8400-e29b-41d4-a716-446655440002';
const CONTACT_ID = '550e8400-e29b-41d4-a716-446655440003';
const USER_ID = '550e8400-e29b-41d4-a716-446655440004';

function buildCaseRow(overrides: Partial<CaseRow> = {}): CaseRow {
    return {
        id: CASE_ID,
        category: CASE_CATEGORY.CIVIL,
        archived: false,
        created_by_user_id: USER_ID,
        contact_id: null,
        ...overrides,
    };
}

describe('updateService', () => {
    beforeEach(() => {
        jest.clearAllMocks();

        mockedUpdateCase.mockResolvedValue({
            id: CASE_ID,
        });
    });

    it('actualiza el caso cuando existe, no está archivado y no cambia contacto', async () => {
        const request: UpdateRequest = {
            title: 'Nuevo título válido',
            description: 'Nueva descripción suficientemente larga.',
            category: CASE_CATEGORY.CIVIL,
            urgency: CASE_URGENCY.MEDIUM,
            status: CASE_STATUS.IN_PROGRESS,
            reference_code: 'CASE-2026-001',
        };

        mockedGetCaseById.mockResolvedValue(buildCaseRow());

        await updateService(CASE_ID, request, WORKSPACE_ID);

        expect(mockedGetCaseById).toHaveBeenCalledTimes(1);
        expect(mockedGetCaseById).toHaveBeenCalledWith(CASE_ID, WORKSPACE_ID);

        expect(mockedLawyerOwnsContact).not.toHaveBeenCalled();

        expect(mockedUpdateCase).toHaveBeenCalledTimes(1);
        expect(mockedUpdateCase).toHaveBeenCalledWith(CASE_ID, {
            title: 'Nuevo título válido',
            description: 'Nueva descripción suficientemente larga.',
            category: CASE_CATEGORY.CIVIL,
            urgency: CASE_URGENCY.MEDIUM,
            status: CASE_STATUS.IN_PROGRESS,
            reference_code: 'CASE-2026-001',
            contact_id: undefined,
        });
    });

    it('valida contacto y actualiza con contact_id cuando se envía un contacto nuevo', async () => {
        const request: UpdateRequest = {
            contact_id: CONTACT_ID,
        };

        mockedGetCaseById.mockResolvedValue(buildCaseRow());
        mockedLawyerOwnsContact.mockResolvedValue({
            id: CONTACT_ID,
        });

        await updateService(CASE_ID, request, WORKSPACE_ID);

        expect(mockedLawyerOwnsContact).toHaveBeenCalledTimes(1);
        expect(mockedLawyerOwnsContact).toHaveBeenCalledWith(CONTACT_ID, WORKSPACE_ID);

        expect(mockedUpdateCase).toHaveBeenCalledTimes(1);
        expect(mockedUpdateCase).toHaveBeenCalledWith(CASE_ID, {
            title: undefined,
            description: undefined,
            category: undefined,
            urgency: undefined,
            status: undefined,
            reference_code: undefined,
            contact_id: CONTACT_ID,
        });
    });

    it('permite desconectar contacto cuando contact_id es null', async () => {
        const request: UpdateRequest = {
            contact_id: null,
        };

        mockedGetCaseById.mockResolvedValue(
            buildCaseRow({
                contact_id: CONTACT_ID,
            }),
        );

        await updateService(CASE_ID, request, WORKSPACE_ID);

        expect(mockedLawyerOwnsContact).not.toHaveBeenCalled();

        expect(mockedUpdateCase).toHaveBeenCalledTimes(1);
        expect(mockedUpdateCase).toHaveBeenCalledWith(CASE_ID, {
            title: undefined,
            description: undefined,
            category: undefined,
            urgency: undefined,
            status: undefined,
            reference_code: undefined,
            contact_id: null,
        });
    });

    it('lanza AppError cuando el caso no existe', async () => {
        mockedGetCaseById.mockResolvedValue(null);

        await expect(updateService(CASE_ID, {}, WORKSPACE_ID)).rejects.toMatchObject({
            message: CASES_SHARED_MESSAGES.CASE_NOT_FOUND,
            statusCode: HttpStatusCodes.NOT_FOUND.code,
        } satisfies Partial<AppError>);

        expect(mockedLawyerOwnsContact).not.toHaveBeenCalled();
        expect(mockedUpdateCase).not.toHaveBeenCalled();
    });

    it('lanza AppError cuando el caso está archivado', async () => {
        mockedGetCaseById.mockResolvedValue(
            buildCaseRow({
                archived: true,
            }),
        );

        await expect(updateService(CASE_ID, {}, WORKSPACE_ID)).rejects.toMatchObject({
            message: CASES_SHARED_MESSAGES.CASE_ALREADY_ARCHIVED,
            statusCode: HttpStatusCodes.CONFLICT.code,
        } satisfies Partial<AppError>);

        expect(mockedLawyerOwnsContact).not.toHaveBeenCalled();
        expect(mockedUpdateCase).not.toHaveBeenCalled();
    });

    it('lanza AppError cuando el contacto enviado no pertenece al workspace o está archivado', async () => {
        mockedGetCaseById.mockResolvedValue(buildCaseRow());
        mockedLawyerOwnsContact.mockResolvedValue(null);

        await expect(
            updateService(
                CASE_ID,
                {
                    contact_id: CONTACT_ID,
                },
                WORKSPACE_ID,
            ),
        ).rejects.toMatchObject({
            message: CASES_MANAGE_MESSAGES.CONTACT_NOT_FOUND,
            statusCode: HttpStatusCodes.FORBIDDEN.code,
        } satisfies Partial<AppError>);

        expect(mockedLawyerOwnsContact).toHaveBeenCalledTimes(1);
        expect(mockedLawyerOwnsContact).toHaveBeenCalledWith(CONTACT_ID, WORKSPACE_ID);
        expect(mockedUpdateCase).not.toHaveBeenCalled();
    });
});