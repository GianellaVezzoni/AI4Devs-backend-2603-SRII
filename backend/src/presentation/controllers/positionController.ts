import { Request, Response } from 'express';
import { getCandidatesByPosition, updateCandidateStage } from '../../application/services/positionService';

export const getCandidatesByPositionController = async (req: Request, res: Response) => {
    const positionId = parseInt(req.params.id);
    if (isNaN(positionId)) {
        return res.status(400).json({ error: 'Invalid position ID' });
    }

    try {
        const candidates = await getCandidatesByPosition(positionId);
        return res.status(200).json(candidates);
    } catch (error) {
        if (error instanceof Error && error.message === 'Position not found') {
            return res.status(404).json({ error: error.message });
        }
        return res.status(500).json({ error: 'Internal Server Error' });
    }
};

export const updateCandidateStageController = async (req: Request, res: Response) => {
    const candidateId = parseInt(req.params.id);
    if (isNaN(candidateId)) {
        return res.status(400).json({ error: 'Invalid candidate ID' });
    }

    const { positionId, currentInterviewStep } = req.body;
    if (!positionId || !currentInterviewStep) {
        return res.status(400).json({ error: 'positionId and currentInterviewStep are required' });
    }

    try {
        const updated = await updateCandidateStage(candidateId, positionId, currentInterviewStep);
        return res.status(200).json(updated);
    } catch (error) {
        if (error instanceof Error) {
            const notFoundMessages = ['Application not found', 'Interview step not found'];
            if (notFoundMessages.includes(error.message)) {
                return res.status(404).json({ error: error.message });
            }
        }
        return res.status(500).json({ error: 'Internal Server Error' });
    }
};
