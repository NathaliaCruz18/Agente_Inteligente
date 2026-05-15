import crypto from 'crypto';

import {
    CASES_MANAGE_MESSAGES,
    PLANS_MIDDLEWARE_MESSAGES,
    HttpStatusCodes,
    WORKSPACES_MESSAGES,
} from '../../../../../../constants';
import { CASE_CATEGORY, CASE_STATUS, CASE_URGENCY } from '../../../../../../types';
import { AppError, assertCasesLimit } from '../../../../../../utils';
import {
    createCase,
    createFolder,
    findContactByIdForLawyer,
    getWorkspaceCaseCapacity,
    linkFilesToCase,
    linkFilesToFolder,
} from '../data/create.repository';
import type { CreateRequest } from '../domain/create.payload';
import { createService } from '../presentation/create.service';

jest.mock('../../../../../../utils', () => {
    const actual = jest.requireActual<typeof import('../../../../../../utils')>(
        '../../../../../../utils',
    );

    return {
        ...actual,
        assertCasesLimit: jest.fn(),
    };
});

jest.mock('../data/create.repository', () => ({
    createCase: jest.fn(),
    createFolder: jest.fn(),
    findContactByIdForLawyer: jest.fn(),
    getWorkspaceCaseCapacity: jest.fn(),
    linkFilesToCase: jest.fn(),
    linkFilesToFolder: jest.fn(),
}));

const mockedAssertCasesLimit = jest.mocked(assertCasesLimit);
const mockedCreateCase = jest.mocked(createCase);
const mockedCreateFolder = jest.mocked(createFolder);
const mockedFindContactByIdForLawyer = jest.mocked(findContactByIdForLawyer);
const mockedGetWorkspaceCaseCapacity = jest.mocked(getWorkspaceCaseCapacity);
const mockedLinkFilesToCase = jest.mocked(linkFilesToCase);
const mockedLinkFilesToFolder = jest.mocked(linkFilesToFolder);

const USER_ID = '550e8400-e29b-41d4-a716-446655440000';
const WORKSPACE_ID = '550e8400-e29b-41d4-a716-446655440001';
const CASE_ID = '550e8400-e29b-41d4-a716-446655440002';
const CONTACT_ID = '550e8400-e29b-41d4-a716-446655440003';
const FOLDER_ID = '550e8400-e29b-41d4-a716-446655440004';
const FILE_ID_ONE = '550e8400-e29b-41d4-a716-446655440005';
const FILE_ID_TWO = '550e8400-e29b-41d4-a716-446655440006';

function buildRequest(overrides: Partial<CreateRequest> = {}): CreateRequest {
    return {
        title: 'Caso laboral válido',
        description: 'Descripción suficientemente larga para crear un caso válido.',
        category: CASE_CATEGORY.LABOR,
        urgency: CASE_URGENCY.HIGH,
        status: CASE_STATUS.IN_PROGRESS,
        reference_code: 'CASE-001',
        ...overrides,
    };
}

function buildCapacity(
    casesLimit: number,
    currentCases: number,
): Awaited<ReturnType<typeof getWorkspaceCaseCapacity>> {
    return {
        subscription: {
            plan: {
                cases_limit: casesLimit,
            },
        },
        _count: {
            cases: currentCases,
        },
    } as Awaited<ReturnType<typeof getWorkspaceCaseCapacity>>;
}

function buildCreatedCase(): Awaited<ReturnType<typeof createCase>> {
    return {
        id: CASE_ID,
        title: 'Caso laboral válido',
    } as unknown as Awaited<ReturnType<typeof createCase>>;
}

function buildFolder(): Awaited<ReturnType<typeof createFolder>> {
    return {
        id: FOLDER_ID,
        name: 'Caso laboral válido - CASE-001 - 550e8400-e29b-41d4-a716-446655440002',
    } as unknown as Awaited<ReturnType<typeof createFolder>>;
}

function buildContact(): Awaited<ReturnType<typeof findContactByIdForLawyer>> {
    return {
        id: CONTACT_ID,
    } as unknown as Awaited<ReturnType<typeof findContactByIdForLawyer>>;
}

describe('createService', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('crea un caso, crea su carpeta y no vincula archivos cuando file_ids no viene', async () => {
        const request = buildRequest();

        mockedGetWorkspaceCaseCapacity.mockResolvedValue(buildCapacity(10, 2));
        mockedAssertCasesLimit.mockReturnValue();
        mockedCreateCase.mockResolvedValue(buildCreatedCase());
        mockedCreateFolder.mockResolvedValue(buildFolder());

        await createService(request, USER_ID, WORKSPACE_ID);

        expect(mockedGetWorkspaceCaseCapacity).toHaveBeenCalledTimes(1);
        expect(mockedGetWorkspaceCaseCapacity).toHaveBeenCalledWith(WORKSPACE_ID);

        expect(mockedAssertCasesLimit).toHaveBeenCalledTimes(1);
        expect(mockedAssertCasesLimit).toHaveBeenCalledWith({
            currentCases: 2,
            casesLimit: 10,
        });

        expect(mockedFindContactByIdForLawyer).not.toHaveBeenCalled();

        expect(mockedCreateCase).toHaveBeenCalledTimes(1);
        expect(mockedCreateCase).toHaveBeenCalledWith({
            title: 'Caso laboral válido',
            description: 'Descripción suficientemente larga para crear un caso válido.',
            category: CASE_CATEGORY.LABOR,
            urgency: CASE_URGENCY.HIGH,
            status: CASE_STATUS.IN_PROGRESS,
            user_id: USER_ID,
            workspace_id: WORKSPACE_ID,
            contact: undefined,
            reference_code: 'CASE-001',
        });

        expect(mockedCreateFolder).toHaveBeenCalledTimes(1);
        expect(mockedCreateFolder).toHaveBeenCalledWith(
            WORKSPACE_ID,
            CASE_ID,
            `Caso laboral válido - CASE-001 - ${CASE_ID}`,
        );

        expect(mockedLinkFilesToCase).not.toHaveBeenCalled();
        expect(mockedLinkFilesToFolder).not.toHaveBeenCalled();
    });

    it('usa valores por defecto para urgency y status cuando no vienen en el request', async () => {
        const request = buildRequest({
            urgency: CASE_URGENCY.MEDIUM,
        });

        const requestWithoutStatus: CreateRequest = {
            title: request.title,
            description: request.description,
            category: request.category,
            urgency: request.urgency,
            reference_code: request.reference_code,
        };

        mockedGetWorkspaceCaseCapacity.mockResolvedValue(buildCapacity(10, 2));
        mockedAssertCasesLimit.mockReturnValue();
        mockedCreateCase.mockResolvedValue(buildCreatedCase());
        mockedCreateFolder.mockResolvedValue(buildFolder());

        await createService(requestWithoutStatus, USER_ID, WORKSPACE_ID);

        expect(mockedCreateCase).toHaveBeenCalledWith({
            title: 'Caso laboral válido',
            description: 'Descripción suficientemente larga para crear un caso válido.',
            category: CASE_CATEGORY.LABOR,
            urgency: CASE_URGENCY.MEDIUM,
            status: CASE_STATUS.IN_PROGRESS,
            user_id: USER_ID,
            workspace_id: WORKSPACE_ID,
            contact: undefined,
            reference_code: 'CASE-001',
        });
    });

    it('genera reference_code cuando no se envía reference_code', async () => {
        const randomUUIDSpy = jest
            .spyOn(crypto, 'randomUUID')
            .mockReturnValue('550e8400-e29b-41d4-a716-446655440099');

        const request: CreateRequest = {
            title: 'Caso laboral válido',
            description: 'Descripción suficientemente larga para crear un caso válido.',
            category: CASE_CATEGORY.LABOR,
            urgency: CASE_URGENCY.HIGH,
            status: CASE_STATUS.IN_PROGRESS,
        };

        mockedGetWorkspaceCaseCapacity.mockResolvedValue(buildCapacity(10, 2));
        mockedAssertCasesLimit.mockReturnValue();
        mockedCreateCase.mockResolvedValue(buildCreatedCase());
        mockedCreateFolder.mockResolvedValue(buildFolder());

        await createService(request, USER_ID, WORKSPACE_ID);

        expect(mockedCreateCase).toHaveBeenCalledWith({
            title: 'Caso laboral válido',
            description: 'Descripción suficientemente larga para crear un caso válido.',
            category: CASE_CATEGORY.LABOR,
            urgency: CASE_URGENCY.HIGH,
            status: CASE_STATUS.IN_PROGRESS,
            user_id: USER_ID,
            workspace_id: WORKSPACE_ID,
            contact: undefined,
            reference_code: '550e8400-e29b-41d4-a716-446655440099',
        });

        expect(mockedCreateFolder).toHaveBeenCalledWith(
            WORKSPACE_ID,
            CASE_ID,
            `Caso laboral válido - 550e8400-e29b-41d4-a716-446655440099 - ${CASE_ID}`,
        );

        randomUUIDSpy.mockRestore();
    });

    it('valida contacto y crea el caso vinculado al contacto cuando contact_id viene', async () => {
        const request = buildRequest({
            contact_id: CONTACT_ID,
        });

        mockedGetWorkspaceCaseCapacity.mockResolvedValue(buildCapacity(10, 2));
        mockedAssertCasesLimit.mockReturnValue();
        mockedFindContactByIdForLawyer.mockResolvedValue(buildContact());
        mockedCreateCase.mockResolvedValue(buildCreatedCase());
        mockedCreateFolder.mockResolvedValue(buildFolder());

        await createService(request, USER_ID, WORKSPACE_ID);

        expect(mockedFindContactByIdForLawyer).toHaveBeenCalledTimes(1);
        expect(mockedFindContactByIdForLawyer).toHaveBeenCalledWith(CONTACT_ID, WORKSPACE_ID);

        expect(mockedCreateCase).toHaveBeenCalledWith({
            title: 'Caso laboral válido',
            description: 'Descripción suficientemente larga para crear un caso válido.',
            category: CASE_CATEGORY.LABOR,
            urgency: CASE_URGENCY.HIGH,
            status: CASE_STATUS.IN_PROGRESS,
            user_id: USER_ID,
            workspace_id: WORKSPACE_ID,
            contact: CONTACT_ID,
            reference_code: 'CASE-001',
        });
    });

    it('vincula archivos al caso y a la carpeta cuando file_ids tiene elementos', async () => {
        const request = buildRequest({
            file_ids: [FILE_ID_ONE, FILE_ID_TWO],
        });

        mockedGetWorkspaceCaseCapacity.mockResolvedValue(buildCapacity(10, 2));
        mockedAssertCasesLimit.mockReturnValue();
        mockedCreateCase.mockResolvedValue(buildCreatedCase());
        mockedCreateFolder.mockResolvedValue(buildFolder());
        mockedLinkFilesToCase.mockResolvedValue({ count: 2 });
        mockedLinkFilesToFolder.mockResolvedValue({ count: 2 });

        await createService(request, USER_ID, WORKSPACE_ID);

        expect(mockedLinkFilesToCase).toHaveBeenCalledTimes(1);
        expect(mockedLinkFilesToCase).toHaveBeenCalledWith(
            CASE_ID,
            [FILE_ID_ONE, FILE_ID_TWO],
            WORKSPACE_ID,
        );

        expect(mockedLinkFilesToFolder).toHaveBeenCalledTimes(1);
        expect(mockedLinkFilesToFolder).toHaveBeenCalledWith(FOLDER_ID, [
            FILE_ID_ONE,
            FILE_ID_TWO,
        ]);
    });

    it('no vincula archivos cuando file_ids es un arreglo vacío', async () => {
        const request = buildRequest({
            file_ids: [],
        });

        mockedGetWorkspaceCaseCapacity.mockResolvedValue(buildCapacity(10, 2));
        mockedAssertCasesLimit.mockReturnValue();
        mockedCreateCase.mockResolvedValue(buildCreatedCase());
        mockedCreateFolder.mockResolvedValue(buildFolder());

        await createService(request, USER_ID, WORKSPACE_ID);

        expect(mockedLinkFilesToCase).not.toHaveBeenCalled();
        expect(mockedLinkFilesToFolder).not.toHaveBeenCalled();
    });

    it('lanza AppError 403 cuando el workspace no tiene plan', async () => {
        const request = buildRequest();

        mockedGetWorkspaceCaseCapacity.mockResolvedValue({
            subscription: null,
            _count: {
                cases: 2,
            },
        } as Awaited<ReturnType<typeof getWorkspaceCaseCapacity>>);

        const promise = createService(request, USER_ID, WORKSPACE_ID);

        await expect(promise).rejects.toBeInstanceOf(AppError);
        await expect(promise).rejects.toMatchObject({
            message: WORKSPACES_MESSAGES.WORKSPACE_PLAN_NOT_FOUND,
            statusCode: HttpStatusCodes.FORBIDDEN.code,
        });

        expect(mockedAssertCasesLimit).not.toHaveBeenCalled();
        expect(mockedCreateCase).not.toHaveBeenCalled();
        expect(mockedCreateFolder).not.toHaveBeenCalled();
    });

    it('propaga el error de assertCasesLimit cuando se supera el límite de casos', async () => {
        const request = buildRequest();
        const limitError = new AppError(
            PLANS_MIDDLEWARE_MESSAGES.CASES_LIMIT_REACHED_ERROR,
            HttpStatusCodes.FORBIDDEN.code,
        );

        mockedGetWorkspaceCaseCapacity.mockResolvedValue(buildCapacity(2, 2));
        mockedAssertCasesLimit.mockImplementation(() => {
            throw limitError;
        });

        const promise = createService(request, USER_ID, WORKSPACE_ID);

        await expect(promise).rejects.toBe(limitError);

        expect(mockedCreateCase).not.toHaveBeenCalled();
        expect(mockedCreateFolder).not.toHaveBeenCalled();
    });

    it('lanza AppError 403 cuando el contacto no existe o no pertenece al workspace', async () => {
        const request = buildRequest({
            contact_id: CONTACT_ID,
        });

        mockedGetWorkspaceCaseCapacity.mockResolvedValue(buildCapacity(10, 2));
        mockedAssertCasesLimit.mockReturnValue();
        mockedFindContactByIdForLawyer.mockResolvedValue(null);

        const promise = createService(request, USER_ID, WORKSPACE_ID);

        await expect(promise).rejects.toBeInstanceOf(AppError);
        await expect(promise).rejects.toMatchObject({
            message: CASES_MANAGE_MESSAGES.CONTACT_NOT_FOUND,
            statusCode: HttpStatusCodes.FORBIDDEN.code,
        });

        expect(mockedCreateCase).not.toHaveBeenCalled();
        expect(mockedCreateFolder).not.toHaveBeenCalled();
    });

    it('propaga error si createCase falla', async () => {
        const request = buildRequest();

        mockedGetWorkspaceCaseCapacity.mockResolvedValue(buildCapacity(10, 2));
        mockedAssertCasesLimit.mockReturnValue();
        mockedCreateCase.mockRejectedValue(new Error('database failed'));

        await expect(createService(request, USER_ID, WORKSPACE_ID)).rejects.toThrow(
            'database failed',
        );

        expect(mockedCreateFolder).not.toHaveBeenCalled();
    });
});