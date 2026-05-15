import { LLAMA_3_3_70B_VERSATILE } from '../../../../../../constants/llm';
import { getLlmClient } from '../../../../../../infrastructure/llm';
import { improvePromptService } from '../presentation/improve.service';

jest.mock('../../../../../../infrastructure/llm', () => ({
    getLlmClient: jest.fn(),
}));

type GenerateJsonMock = (humanPrompt: string, systemPrompt: string) => Promise<string>;

const mockedGetLlmClient = jest.mocked(getLlmClient);

const mockGenerateJson = jest.fn<ReturnType<GenerateJsonMock>, Parameters<GenerateJsonMock>>();

describe('improvePromptService', () => {
    beforeEach(() => {
        jest.clearAllMocks();
        const mockGenerate = jest.fn();

        mockedGetLlmClient.mockReturnValue({
            generate: mockGenerate,
            generateJson: mockGenerateJson,
        } as unknown as ReturnType<typeof getLlmClient>);
    });

    it('genera preguntas y respuestas normalizadas desde una respuesta válida del LLM', async () => {
        const llmResponse = JSON.stringify({
            items: [
                {
                    question: '¿En qué jurisdicción ocurrió el problema?',
                    answers: ['Perú', 'España', 'No lo sé todavía'],
                },
                {
                    question: '¿Qué resultado quieres obtener?',
                    answers: ['Reclamar', 'Negociar', 'Recibir orientación'],
                },
                {
                    question: '¿Ya recibiste algún documento?',
                    answers: ['Sí, una carta', 'Sí, una notificación', 'No he recibido nada'],
                },
            ],
        });

        mockGenerateJson.mockResolvedValue(llmResponse);

        const result = await improvePromptService('Tengo un problema con un contrato');

        expect(mockedGetLlmClient).toHaveBeenCalledWith(LLAMA_3_3_70B_VERSATILE, 600);

        expect(mockGenerateJson).toHaveBeenCalledWith(
            'Consulta del usuario:\nTengo un problema con un contrato',
            expect.stringContaining('Eres un asistente legal.'),
        );

        expect(result).toEqual({
            items: [
                {
                    question: '¿En qué jurisdicción ocurrió el problema?',
                    answers: ['Perú', 'España', 'No lo sé todavía'],
                },
                {
                    question: '¿Qué resultado quieres obtener?',
                    answers: ['Reclamar', 'Negociar', 'Recibir orientación'],
                },
                {
                    question: '¿Ya recibiste algún documento?',
                    answers: ['Sí, una carta', 'Sí, una notificación', 'No he recibido nada'],
                },
            ],
        });
    });

    it('recorta preguntas y respuestas vacías, y completa respuestas faltantes con fallback', async () => {
        const llmResponse = JSON.stringify({
            items: [
                {
                    question: ' ¿Dónde ocurrió el hecho? ',
                    answers: [' Perú ', '', ' No estoy seguro '],
                },
                {
                    question: '¿Qué documento recibiste?',
                    answers: ['Carta notarial'],
                },
                {
                    question: '¿Qué objetivo tienes?',
                    answers: [],
                },
            ],
        });

        mockGenerateJson.mockResolvedValue(llmResponse);

        const result = await improvePromptService('Necesito ayuda legal');

        expect(result).toEqual({
            items: [
                {
                    question: '¿Dónde ocurrió el hecho?',
                    answers: [
                        'Perú',
                        'No estoy seguro',
                        'Aún no lo tengo claro; busco criterios generales',
                    ],
                },
                {
                    question: '¿Qué documento recibiste?',
                    answers: [
                        'Carta notarial',
                        'Qué documentos o avisos ya he recibido',
                        'Qué resultado concreto quiero (reclamar, rescindir, orientación, etc.)',
                    ],
                },
                {
                    question: '¿Qué objetivo tienes?',
                    answers: [
                        'Solo información jurídica general sobre el tema',
                        'Pasos para iniciar un procedimiento o reclamación',
                        'Revisión o redacción de un texto (contrato, carta, recurso)',
                    ],
                },
            ],
        });
    });

    it('completa preguntas faltantes con fallback cuando el LLM devuelve menos de 3 items válidos', async () => {
        const llmResponse = JSON.stringify({
            items: [
                {
                    question: '¿Cuál es el problema principal?',
                    answers: ['Despido', 'Deuda', 'Contrato'],
                },
            ],
        });

        mockGenerateJson.mockResolvedValue(llmResponse);

        const result = await improvePromptService('Consulta laboral');

        expect(result).toEqual({
            items: [
                {
                    question: '¿Cuál es el problema principal?',
                    answers: ['Despido', 'Deuda', 'Contrato'],
                },
                {
                    question: '¿Qué hechos concretos o situación quieres resolver o entender?',
                    answers: [
                        'Un resumen de los hechos y fechas relevantes',
                        'Qué documentos o avisos ya he recibido',
                        'Qué resultado concreto quiero (reclamar, rescindir, orientación, etc.)',
                    ],
                },
                {
                    question: '¿Buscas orientación general o pasos para un procedimiento concreto?',
                    answers: [
                        'Solo información jurídica general sobre el tema',
                        'Pasos para iniciar un procedimiento o reclamación',
                        'Revisión o redacción de un texto (contrato, carta, recurso)',
                    ],
                },
            ],
        });
    });

    it('usa fallback cuando el LLM devuelve JSON inválido', async () => {
        mockGenerateJson.mockResolvedValue('respuesta no json');

        const result = await improvePromptService('Necesito ayuda');

        expect(result).toEqual({
            items: [
                {
                    question: '¿En qué país o jurisdicción aplica tu consulta?',
                    answers: [
                        'España (indicando comunidad autónoma si aplica)',
                        'Otro país de la UE o fuera de la UE',
                        'Aún no lo tengo claro; busco criterios generales',
                    ],
                },
                {
                    question: '¿Qué hechos concretos o situación quieres resolver o entender?',
                    answers: [
                        'Un resumen de los hechos y fechas relevantes',
                        'Qué documentos o avisos ya he recibido',
                        'Qué resultado concreto quiero (reclamar, rescindir, orientación, etc.)',
                    ],
                },
                {
                    question: '¿Buscas orientación general o pasos para un procedimiento concreto?',
                    answers: [
                        'Solo información jurídica general sobre el tema',
                        'Pasos para iniciar un procedimiento o reclamación',
                        'Revisión o redacción de un texto (contrato, carta, recurso)',
                    ],
                },
            ],
        });
    });

    it('usa fallback cuando generateJson lanza error', async () => {
        mockGenerateJson.mockRejectedValue(new Error('LLM unavailable'));

        const result = await improvePromptService('Necesito ayuda');

        expect(result.items).toHaveLength(3);
        expect(result.items[0].question).toBe('¿En qué país o jurisdicción aplica tu consulta?');
        expect(result.items[0].answers).toHaveLength(3);
    });

    it('usa fallback cuando la estructura del JSON no cumple el schema esperado', async () => {
        const llmResponse = JSON.stringify({
            items: [
                {
                    question: 123,
                    answers: ['Perú', 'España', 'Otro'],
                },
            ],
        });

        mockGenerateJson.mockResolvedValue(llmResponse);

        const result = await improvePromptService('Consulta');

        expect(result.items).toHaveLength(3);
        expect(result.items[0]).toEqual({
            question: '¿En qué país o jurisdicción aplica tu consulta?',
            answers: [
                'España (indicando comunidad autónoma si aplica)',
                'Otro país de la UE o fuera de la UE',
                'Aún no lo tengo claro; busco criterios generales',
            ],
        });
    });
});