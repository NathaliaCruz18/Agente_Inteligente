import { LLAMA_3_3_70B_VERSATILE } from '../../../../../../constants/llm';
import { getLlmClient } from '../../../../../../infrastructure/llm';
import { refineWithAnswersPromptService } from '../presentation/refine_with_answers.service';

jest.mock('../../../../../../infrastructure/llm', () => ({
    getLlmClient: jest.fn(),
}));

type GenerateJsonMock = (humanPrompt: string, systemPrompt: string) => Promise<string>;
type GenerateMock = (prompt: string, systemPrompt?: string) => Promise<string>;

const mockedGetLlmClient = jest.mocked(getLlmClient);

const mockGenerateJson = jest.fn<
    ReturnType<GenerateJsonMock>,
    Parameters<GenerateJsonMock>
>();

const mockGenerate = jest.fn<
    ReturnType<GenerateMock>,
    Parameters<GenerateMock>
>();

describe('refineWithAnswersPromptService', () => {
    beforeEach(() => {
        jest.clearAllMocks();

        mockedGetLlmClient.mockReturnValue({
            generate: mockGenerate,
            generateJson: mockGenerateJson,
        } as unknown as ReturnType<typeof getLlmClient>);
    });

    it('retorna query mejorada cuando el LLM responde JSON válido', async () => {
        mockGenerateJson.mockResolvedValue(
            JSON.stringify({
                improved_query:
                    'Necesito orientación legal sobre un despido ocurrido en Perú, considerando que recibí una carta notarial y deseo reclamar beneficios laborales pendientes.',
            }),
        );

        const result = await refineWithAnswersPromptService('Me despidieron', [
            {
                question: '¿En qué país ocurrió el caso?',
                answer: 'En Perú.',
            },
            {
                question: '¿Qué documento recibiste?',
                answer: 'Una carta notarial.',
            },
        ]);

        expect(mockedGetLlmClient).toHaveBeenCalledWith(
            LLAMA_3_3_70B_VERSATILE,
            1200,
        );

        expect(mockGenerateJson).toHaveBeenCalledTimes(1);

        const [humanPrompt, systemPrompt] = mockGenerateJson.mock.calls[0];

        expect(humanPrompt).toContain('Consulta original del usuario:');
        expect(humanPrompt).toContain('Me despidieron');
        expect(humanPrompt).toContain('Preguntas aclaratorias y respuestas del cliente:');
        expect(humanPrompt).toContain('1. Pregunta: ¿En qué país ocurrió el caso?');
        expect(humanPrompt).toContain('Respuesta del cliente: En Perú.');
        expect(systemPrompt).toContain('Eres un asistente legal');

        expect(result).toEqual({
            query:
                'Necesito orientación legal sobre un despido ocurrido en Perú, considerando que recibí una carta notarial y deseo reclamar beneficios laborales pendientes.',
        });
    });

    it('hace trim del improved_query devuelto por el LLM', async () => {
        mockGenerateJson.mockResolvedValue(
            JSON.stringify({
                improved_query: '   Consulta mejorada con contexto legal.   ',
            }),
        );

        const result = await refineWithAnswersPromptService('Consulta base', []);

        expect(result).toEqual({
            query: 'Consulta mejorada con contexto legal.',
        });
    });

    it('retorna fallback cuando el LLM devuelve JSON inválido', async () => {
        mockGenerateJson.mockResolvedValue('respuesta no json');

        const result = await refineWithAnswersPromptService('Necesito ayuda legal', [
            {
                question: '¿Cuál es el problema?',
                answer: 'Incumplimiento de contrato.',
            },
        ]);

        expect(result).toEqual({
            query:
                'Necesito ayuda legal\n\nContexto aportado por el cliente:\n- ¿Cuál es el problema? Incumplimiento de contrato.',
        });
    });

    it('retorna fallback cuando el LLM devuelve schema inválido', async () => {
        mockGenerateJson.mockResolvedValue(
            JSON.stringify({
                query: 'Campo incorrecto',
            }),
        );

        const result = await refineWithAnswersPromptService('Consulta original', [
            {
                question: '¿Qué deseas lograr?',
                answer: 'Presentar un reclamo.',
            },
        ]);

        expect(result).toEqual({
            query:
                'Consulta original\n\nContexto aportado por el cliente:\n- ¿Qué deseas lograr? Presentar un reclamo.',
        });
    });

    it('retorna fallback cuando improved_query viene vacío', async () => {
        mockGenerateJson.mockResolvedValue(
            JSON.stringify({
                improved_query: '   ',
            }),
        );

        const result = await refineWithAnswersPromptService('Consulta original', [
            {
                question: '¿Dónde ocurrió?',
                answer: 'En Lima.',
            },
        ]);

        expect(result).toEqual({
            query:
                'Consulta original\n\nContexto aportado por el cliente:\n- ¿Dónde ocurrió? En Lima.',
        });
    });

    it('retorna la query original como fallback cuando no hay preguntas', async () => {
        mockGenerateJson.mockRejectedValue(new Error('LLM unavailable'));

        const result = await refineWithAnswersPromptService(
            'Quiero saber si puedo reclamar',
            [],
        );

        expect(result).toEqual({
            query: 'Quiero saber si puedo reclamar',
        });
    });

    it('retorna fallback con contexto cuando el cliente LLM falla', async () => {
        mockGenerateJson.mockRejectedValue(new Error('LLM unavailable'));

        const result = await refineWithAnswersPromptService('Tengo un problema laboral', [
            {
                question: '¿Qué ocurrió?',
                answer: 'Me despidieron sin aviso.',
            },
            {
                question: '¿Qué buscas?',
                answer: 'Saber si puedo reclamar indemnización.',
            },
        ]);

        expect(result).toEqual({
            query:
                'Tengo un problema laboral\n\nContexto aportado por el cliente:\n- ¿Qué ocurrió? Me despidieron sin aviso.\n- ¿Qué buscas? Saber si puedo reclamar indemnización.',
        });
    });
});