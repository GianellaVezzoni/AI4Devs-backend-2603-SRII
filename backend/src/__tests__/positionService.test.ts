// Mock variables must be prefixed with "mock" to be accessible inside jest.mock factory
const mockPositionFindUnique = jest.fn();
const mockApplicationFindMany = jest.fn();
const mockApplicationFindFirst = jest.fn();
const mockApplicationFindUnique = jest.fn();
const mockApplicationUpdate = jest.fn();
const mockInterviewStepFindUnique = jest.fn();

jest.mock('@prisma/client', () => ({
    PrismaClient: jest.fn().mockImplementation(() => ({
        position: {
            findUnique: mockPositionFindUnique,
        },
        application: {
            findMany: mockApplicationFindMany,
            findFirst: mockApplicationFindFirst,
            findUnique: mockApplicationFindUnique,
            update: mockApplicationUpdate,
        },
        interviewStep: {
            findUnique: mockInterviewStepFindUnique,
        },
    })),
}));

import { getCandidatesByPosition, updateCandidateStage } from '../application/services/positionService';

describe('getCandidatesByPosition', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('should throw an error if the position does not exist', async () => {
        mockPositionFindUnique.mockResolvedValue(null);

        await expect(getCandidatesByPosition(999)).rejects.toThrow('Position not found');

        expect(mockPositionFindUnique).toHaveBeenCalledWith(
            expect.objectContaining({ where: { id: 999 } })
        );
    });

    it('should return an empty array when the position has no applications', async () => {
        mockPositionFindUnique.mockResolvedValue({ id: 1, title: 'Software Engineer', applications: [] });

        const result = await getCandidatesByPosition(1);

        expect(result).toEqual([]);
        expect(mockApplicationFindMany).not.toHaveBeenCalled();
    });

    it('should return candidates with fullName, currentInterviewStep and averageScore', async () => {
        mockPositionFindUnique.mockResolvedValue({
            id: 1,
            title: 'Software Engineer',
            applications: [
                {
                    candidateId: 1,
                    currentInterviewStep: 2,
                    candidate: { firstName: 'Jane', lastName: 'Doe' },
                    interviewStep: { name: 'Technical Interview' },
                    interviews: [{ score: 8 }, { score: 6 }],
                },
                {
                    candidateId: 2,
                    currentInterviewStep: 3,
                    candidate: { firstName: 'John', lastName: 'Smith' },
                    interviewStep: { name: 'HR Screen' },
                    interviews: [{ score: 9 }],
                },
            ],
        });

        const result = await getCandidatesByPosition(1);

        expect(result).toEqual([
            {
                candidateId: 1,
                fullName: 'Jane Doe',
                currentInterviewStep: 2,
                currentInterviewStepName: 'Technical Interview',
                averageScore: 7,
            },
            {
                candidateId: 2,
                fullName: 'John Smith',
                currentInterviewStep: 3,
                currentInterviewStepName: 'HR Screen',
                averageScore: 9,
            },
        ]);
    });

    it('should return averageScore as null when candidate has no scored interviews', async () => {
        mockPositionFindUnique.mockResolvedValue({
            id: 1,
            title: 'Software Engineer',
            applications: [
                {
                    candidateId: 1,
                    currentInterviewStep: 1,
                    candidate: { firstName: 'Alice', lastName: 'Brown' },
                    interviewStep: { name: 'Phone Screen' },
                    interviews: [],
                },
            ],
        });

        const result = await getCandidatesByPosition(1);

        expect(result[0].averageScore).toBeNull();
    });

    it('should ignore null scores when calculating averageScore', async () => {
        mockPositionFindUnique.mockResolvedValue({
            id: 1,
            title: 'Software Engineer',
            applications: [
                {
                    candidateId: 1,
                    currentInterviewStep: 4,
                    candidate: { firstName: 'Bob', lastName: 'Green' },
                    interviewStep: { name: 'Final Interview' },
                    interviews: [{ score: 10 }, { score: null }, { score: 8 }],
                },
            ],
        });

        const result = await getCandidatesByPosition(1);

        expect(result[0].averageScore).toBe(9);
    });
});

describe('updateCandidateStage', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('should throw an error if no application exists for the candidate and position', async () => {
        mockApplicationFindFirst.mockResolvedValue(null);

        await expect(updateCandidateStage(1, 10, 2)).rejects.toThrow('Application not found');

        expect(mockApplicationFindFirst).toHaveBeenCalledWith({
            where: { candidateId: 1, positionId: 10 },
        });
    });

    it('should throw an error if the target interview step does not exist', async () => {
        mockApplicationFindFirst.mockResolvedValue({ id: 5, candidateId: 1, positionId: 10 });
        mockInterviewStepFindUnique.mockResolvedValue(null);

        await expect(updateCandidateStage(1, 10, 999)).rejects.toThrow('Interview step not found');

        expect(mockInterviewStepFindUnique).toHaveBeenCalledWith({ where: { id: 999 } });
    });

    it('should update and return the application with the new interview step', async () => {
        const existing = { id: 5, candidateId: 1, positionId: 10, currentInterviewStep: 1 };
        const updated = { ...existing, currentInterviewStep: 2 };

        mockApplicationFindFirst.mockResolvedValue(existing);
        mockInterviewStepFindUnique.mockResolvedValue({ id: 2, name: 'Technical Interview' });
        mockApplicationUpdate.mockResolvedValue(updated);

        const result = await updateCandidateStage(1, 10, 2);

        expect(mockApplicationUpdate).toHaveBeenCalledWith({
            where: { id: 5 },
            data: { currentInterviewStep: 2 },
        });
        expect(result).toEqual(updated);
    });
});
