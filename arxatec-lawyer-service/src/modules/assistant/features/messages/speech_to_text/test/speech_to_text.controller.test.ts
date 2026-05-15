import type { Express, Request, Response } from 'express';

import { speechToTextController } from '../presentation/speech_to_text.controller';

import {
    buildHttpResponse,
    extractTextFromAudio,
    getAuthenticatedUser,
} from '../../../../../../utils';

import { getWorkspaceAccess } from '../../../../../../utils';

import { ASSISTANT_MESSAGES, HttpStatusCodes } from '../../../../../../constants';

jest.mock('../../../../../../utils', () => ({
    buildHttpResponse: jest.fn(),
    extractTextFromAudio: jest.fn(),
    getAuthenticatedUser: jest.fn(),
    getWorkspaceAccess: jest.fn(),
}));

const mockedBuildHttpResponse = jest.mocked(buildHttpResponse);
const mockedExtractTextFromAudio = jest.mocked(extractTextFromAudio);
const mockedGetAuthenticatedUser = jest.mocked(getAuthenticatedUser);
const mockedGetWorkspaceAccess = jest.mocked(getWorkspaceAccess);

const USER_ID = '550e8400-e29b-41d4-a716-446655440001';
const WORKSPACE_ID = '550e8400-e29b-41d4-a716-446655440002';

function createMockResponse(): Response {
    const response: Partial<Response> = {};

    response.status = jest.fn(() => response as Response);
    response.json = jest.fn(() => response as Response);

    return response as Response;
}

function createMockAudioFile(): Express.Multer.File {
    return {
        fieldname: 'file',
        originalname: 'audio.webm',
        encoding: '7bit',
        mimetype: 'audio/webm',
        size: 128,
        buffer: Buffer.from('fake-audio-content'),
        destination: '',
        filename: '',
        path: '',
        stream: null as unknown as Express.Multer.File['stream'],
    };
}

describe('speechToTextController', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('responde 400 cuando no se envía archivo de audio', async () => {
        const req = {
            path: '/assistant/messages/speech-to-text',
        } as Partial<Request> as Request;

        const res = createMockResponse();

        const httpResponse = {
            status: HttpStatusCodes.BAD_REQUEST.code,
            message: 'BAD_REQUEST',
            description: 'El archivo de audio es requerido',
            path: req.path,
            timestamp: '2026-01-01T00:00:00.000Z',
            data: null,
            meta: null,
        };

        mockedGetAuthenticatedUser.mockResolvedValue({
            id: USER_ID,
        });

        mockedGetWorkspaceAccess.mockResolvedValue({
            id: WORKSPACE_ID,
            name: 'Workspace Test',
            role: 'owner',
        });

        mockedBuildHttpResponse.mockReturnValue(httpResponse);

        await speechToTextController(req, res);

        expect(mockedGetAuthenticatedUser).toHaveBeenCalledWith(req);
        expect(mockedGetWorkspaceAccess).toHaveBeenCalledWith(req);

        expect(mockedExtractTextFromAudio).not.toHaveBeenCalled();

        expect(mockedBuildHttpResponse).toHaveBeenCalledWith(
            HttpStatusCodes.BAD_REQUEST.code,
            'El archivo de audio es requerido',
            req.path,
        );

        expect(res.status).toHaveBeenCalledWith(HttpStatusCodes.BAD_REQUEST.code);
        expect(res.json).toHaveBeenCalledWith(httpResponse);
    });

    it('transcribe el audio y responde 200 cuando se envía archivo válido', async () => {
        const file = createMockAudioFile();

        const req = {
            path: '/assistant/messages/speech-to-text',
            file,
        } as Partial<Request> as Request;

        const res = createMockResponse();

        const transcription = 'Texto transcrito desde el audio';

        const httpResponse = {
            status: HttpStatusCodes.OK.code,
            message: 'OK',
            description: ASSISTANT_MESSAGES.SPEECH_TO_TEXT_SUCCESSFULLY,
            path: req.path,
            timestamp: '2026-01-01T00:00:00.000Z',
            data: transcription,
            meta: null,
        };

        mockedGetAuthenticatedUser.mockResolvedValue({
            id: USER_ID,
        });

        mockedGetWorkspaceAccess.mockResolvedValue({
            id: WORKSPACE_ID,
            name: 'Workspace Test',
            role: 'owner',
        });

        mockedExtractTextFromAudio.mockResolvedValue(transcription);
        mockedBuildHttpResponse.mockReturnValue(httpResponse);

        await speechToTextController(req, res);

        expect(mockedGetAuthenticatedUser).toHaveBeenCalledWith(req);
        expect(mockedGetWorkspaceAccess).toHaveBeenCalledWith(req);

        expect(mockedExtractTextFromAudio).toHaveBeenCalledWith(
            file.buffer,
            file.mimetype,
        );

        expect(mockedBuildHttpResponse).toHaveBeenCalledWith(
            HttpStatusCodes.OK.code,
            ASSISTANT_MESSAGES.SPEECH_TO_TEXT_SUCCESSFULLY,
            req.path,
            transcription,
        );

        expect(res.status).toHaveBeenCalledWith(HttpStatusCodes.OK.code);
        expect(res.json).toHaveBeenCalledWith(httpResponse);
    });
});