import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export interface CandidateStageResult {
    candidateId: number;
    fullName: string;
    currentInterviewStep: number;
    currentInterviewStepName: string;
    averageScore: number | null;
}

export const getCandidatesByPosition = async (positionId: number): Promise<CandidateStageResult[]> => {
    const position = await prisma.position.findUnique({
        where: { id: positionId },
        include: {
            applications: {
                include: {
                    candidate: { select: { firstName: true, lastName: true } },
                    interviewStep: { select: { name: true } },
                    interviews: { select: { score: true } },
                },
            },
        },
    });

    if (!position) {
        throw new Error('Position not found');
    }

    return position.applications.map(app => {
        const scores = app.interviews
            .map(i => i.score)
            .filter((s): s is number => s !== null);
        const averageScore =
            scores.length > 0
                ? scores.reduce((sum, s) => sum + s, 0) / scores.length
                : null;

        return {
            candidateId: app.candidateId,
            fullName: `${app.candidate.firstName} ${app.candidate.lastName}`,
            currentInterviewStep: app.currentInterviewStep,
            currentInterviewStepName: app.interviewStep.name,
            averageScore,
        };
    });
};

export const updateCandidateStage = async (
    candidateId: number,
    positionId: number,
    newStepId: number
) => {
    const application = await prisma.application.findFirst({
        where: { candidateId, positionId },
    });
    if (!application) {
        throw new Error('Application not found');
    }

    const step = await prisma.interviewStep.findUnique({ where: { id: newStepId } });
    if (!step) {
        throw new Error('Interview step not found');
    }

    return await prisma.application.update({
        where: { id: application.id },
        data: { currentInterviewStep: newStepId },
    });
};
