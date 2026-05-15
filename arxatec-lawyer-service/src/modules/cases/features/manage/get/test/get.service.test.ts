import { CASES_SHARED_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import { AppError } from '../../../../../../utils/errors';
import { getService } from '../presentation/get.service';
import { getCaseById } from '../data/get.repository';
import { mapCaseCreator } from '../../shared/map_case_creator';

jest.mock('../data/get.repository', () => ({
    getCaseById: jest.fn(),
}));

jest.mock('../../shared/map_case_creator', () => ({
    mapCaseCreator: jest.fn(),
}));

const mockedGetCaseById = jest.mocked(getCaseById);
const mockedMapCaseCreator = jest.mocked(mapCaseCreator);

type CaseRow = NonNullable<Awaited<ReturnType<typeof getCaseById>>>;

const CASE_ID = '550e8400-e29b-41d4-a716-446655440001';
const WORKSPACE_ID = '550e8400-e29b-41d4-a716-446655440002';
const USER_ID = '550e8400-e29b-41d4-a716-446655440003';
const CONTACT_ID = '550e8400-e29b-41d4-a716-446655440004';
const FOLDER_ID = '550e8400-e29b-41d4-a716-446655440005';

const CREATED_AT = new Date('2026-04-29T10:00:00.000Z');

function buildCaseRow(overrides: Partial<CaseRow> = {}): CaseRow {
    return {
        id: CASE_ID,
        title: 'Caso de prueba',
        description: 'Descripción completa del caso de prueba.',
        category: 'civil',
        status: 'in_progress',
        urgency: 'medium',
        created_by_user_id: USER_ID,
        contact_id: CONTACT_ID,
        created_at: CREATED_AT,
        reference_code: 'CASE-2026-001',
        created_by: {
            user: {
                first_name: 'Yems',
                last_name: 'Dev',
                profile_image: 'https://example.com/avatar.png',
            },
        },
        folders: [
            {
                id: FOLDER_ID,
            },
        ],
        ...overrides,
    };
}

describe('getService', () => {
    beforeEach(() => {
        jest.clearAllMocks();

        mockedMapCaseCreator.mockReturnValue(null);
    });

    it('retorna el caso mapeado correctamente', async () => {
        const caseRow = buildCaseRow();
        mockedGetCaseById.mockResolvedValue(caseRow);

        const result = await getService(CASE_ID, WORKSPACE_ID);

        expect(mockedGetCaseById).toHaveBeenCalledTimes(1);
        expect(mockedGetCaseById).toHaveBeenCalledWith(CASE_ID, WORKSPACE_ID);

        expect(mockedMapCaseCreator).toHaveBeenCalledTimes(1);
        expect(mockedMapCaseCreator).toHaveBeenCalledWith(caseRow.created_by.user);

        expect(result).toEqual({
            id: CASE_ID,
            title: 'Caso de prueba',
            description: 'Descripción completa del caso de prueba.',
            category: 'civil',
            status: 'in_progress',
            urgency: 'medium',
            created_at: CREATED_AT,
            reference_code: 'CASE-2026-001',
            contact_id: CONTACT_ID,
            folder_id: FOLDER_ID,
            lawyer_id: USER_ID,
            creator: null,
        });
    });

    it('retorna contact_id, folder_id y lawyer_id como null cuando no existen', async () => {
        const caseRow = buildCaseRow({
            contact_id: null,
            created_by_user_id: '',
            folders: [],
            created_by: undefined,
        });

        mockedGetCaseById.mockResolvedValue(caseRow);

        const result = await getService(CASE_ID, WORKSPACE_ID);

        expect(mockedMapCaseCreator).toHaveBeenCalledTimes(1);
        expect(mockedMapCaseCreator).toHaveBeenCalledWith(undefined);

        expect(result.contact_id).toBeNull();
        expect(result.folder_id).toBeNull();
        expect(result.lawyer_id).toBeNull();
        expect(result.creator).toBeNull();
    });

    it('lanza AppError cuando el caso no existe', async () => {
        mockedGetCaseById.mockResolvedValue(null);

        await expect(getService(CASE_ID, WORKSPACE_ID)).rejects.toMatchObject({
            message: CASES_SHARED_MESSAGES.CASE_NOT_FOUND,
            statusCode: HttpStatusCodes.NOT_FOUND.code,
        } satisfies Partial<AppError>);

        expect(mockedGetCaseById).toHaveBeenCalledTimes(1);
        expect(mockedGetCaseById).toHaveBeenCalledWith(CASE_ID, WORKSPACE_ID);
        expect(mockedMapCaseCreator).not.toHaveBeenCalled();
    });
});