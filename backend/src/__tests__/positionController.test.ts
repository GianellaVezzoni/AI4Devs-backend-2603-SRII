import { Request, Response } from 'express';
import {
    getCandidatesByPositionController,
    updateCandidateStageController,
} from '../presentation/controllers/positionController';
import * as positionService from '../application/services/positionService';

// Mock the entire service module so controllers are tested in isolation
jest.mock('../application/services/positionService');

const mockGetCandidatesByPosition = positionService.getCandidatesByPosition as jest.MockedFunction<
    typeof positionService.getCandidatesByPosition
>;
const mockUpdateCandidateStage = positionService.updateCandidateStage as jest.MockedFunction<
    typeof positionService.updateCandidateStage
>;

// ─── Helpers ────────────────────────────────────────────────────────────────

function buildReq(params: Record<string, string> = {}, body: Record<string, unknown> = {}): Request {
    return { params, body } as unknown as Request;
}

function buildRes() {
    const json = jest.fn();
    const status = jest.fn().mockReturnValue({ json });
    const res = { status, json } as unknown as Response;
    return { res, status, json };
}

// ─── GET /positions/:id/candidates ──────────────────────────────────────────

describe('getCandidatesByPositionController', () => {
    beforeEach(() => jest.clearAllMocks());

    it('should return 400 when :id is not a valid number', async () => {
        const req = buildReq({ id: 'abc' });
        const { res, status, json } = buildRes();

        await getCandidatesByPositionController(req, res);

        expect(status).toHaveBeenCalledWith(400);
        expect(json).toHaveBeenCalledWith({ error: 'Invalid position ID' });
        expect(mockGetCandidatesByPosition).not.toHaveBeenCalled();
    });

    it('should return 200 with the candidates list on success', async () => {
        const candidates = [
            {
                candidateId: 1,
                fullName: 'Jane Doe',
                currentInterviewStep: 2,
                currentInterviewStepName: 'Technical Interview',
                averageScore: 8,
            },
        ];
        mockGetCandidatesByPosition.mockResolvedValue(candidates);

        const req = buildReq({ id: '1' });
        const { res, status, json } = buildRes();

        await getCandidatesByPositionController(req, res);

        expect(mockGetCandidatesByPosition).toHaveBeenCalledWith(1);
        expect(status).toHaveBeenCalledWith(200);
        expect(json).toHaveBeenCalledWith(candidates);
    });

    it('should return 200 with an empty array when no candidates are associated', async () => {
        mockGetCandidatesByPosition.mockResolvedValue([]);

        const req = buildReq({ id: '5' });
        const { res, status, json } = buildRes();

        await getCandidatesByPositionController(req, res);

        expect(status).toHaveBeenCalledWith(200);
        expect(json).toHaveBeenCalledWith([]);
    });

    it('should include fullName built from firstName and lastName', async () => {
        const candidates = [
            {
                candidateId: 3,
                fullName: 'Alice Green',
                currentInterviewStep: 3,
                currentInterviewStepName: 'HR Screen',
                averageScore: null,
            },
        ];
        mockGetCandidatesByPosition.mockResolvedValue(candidates);

        const req = buildReq({ id: '2' });
        const { res, status, json } = buildRes();

        await getCandidatesByPositionController(req, res);

        const responsePayload = json.mock.calls[0][0] as typeof candidates;
        expect(responsePayload[0].fullName).toBe('Alice Green');
    });

    it('should include currentInterviewStepName in the response', async () => {
        const candidates = [
            {
                candidateId: 4,
                fullName: 'Bob White',
                currentInterviewStep: 5,
                currentInterviewStepName: 'Final Interview',
                averageScore: 7.5,
            },
        ];
        mockGetCandidatesByPosition.mockResolvedValue(candidates);

        const req = buildReq({ id: '3' });
        const { res, status, json } = buildRes();

        await getCandidatesByPositionController(req, res);

        const responsePayload = json.mock.calls[0][0] as typeof candidates;
        expect(responsePayload[0].currentInterviewStepName).toBe('Final Interview');
        expect(responsePayload[0].currentInterviewStep).toBe(5);
    });

    it('should include averageScore as null when no interviews have a score', async () => {
        const candidates = [
            {
                candidateId: 5,
                fullName: 'Carol Black',
                currentInterviewStep: 1,
                currentInterviewStepName: 'Phone Screen',
                averageScore: null,
            },
        ];
        mockGetCandidatesByPosition.mockResolvedValue(candidates);

        const req = buildReq({ id: '4' });
        const { res, status, json } = buildRes();

        await getCandidatesByPositionController(req, res);

        const responsePayload = json.mock.calls[0][0] as typeof candidates;
        expect(responsePayload[0].averageScore).toBeNull();
    });

    it('should return 404 when the service throws "Position not found"', async () => {
        mockGetCandidatesByPosition.mockRejectedValue(new Error('Position not found'));

        const req = buildReq({ id: '999' });
        const { res, status, json } = buildRes();

        await getCandidatesByPositionController(req, res);

        expect(status).toHaveBeenCalledWith(404);
        expect(json).toHaveBeenCalledWith({ error: 'Position not found' });
    });

    it('should return 500 on an unexpected service error', async () => {
        mockGetCandidatesByPosition.mockRejectedValue(new Error('DB connection lost'));

        const req = buildReq({ id: '1' });
        const { res, status, json } = buildRes();

        await getCandidatesByPositionController(req, res);

        expect(status).toHaveBeenCalledWith(500);
        expect(json).toHaveBeenCalledWith({ error: 'Internal Server Error' });
    });
});

// ─── PUT /candidates/:id/stage ───────────────────────────────────────────────

describe('updateCandidateStageController', () => {
    beforeEach(() => jest.clearAllMocks());

    it('should return 400 when :id is not a valid number', async () => {
        const req = buildReq({ id: 'xyz' }, { positionId: 1, currentInterviewStep: 2 });
        const { res, status, json } = buildRes();

        await updateCandidateStageController(req, res);

        expect(status).toHaveBeenCalledWith(400);
        expect(json).toHaveBeenCalledWith({ error: 'Invalid candidate ID' });
        expect(mockUpdateCandidateStage).not.toHaveBeenCalled();
    });

    it('should return 400 when positionId is missing from the body', async () => {
        const req = buildReq({ id: '1' }, { currentInterviewStep: 2 });
        const { res, status, json } = buildRes();

        await updateCandidateStageController(req, res);

        expect(status).toHaveBeenCalledWith(400);
        expect(json).toHaveBeenCalledWith({
            error: 'positionId and currentInterviewStep are required',
        });
        expect(mockUpdateCandidateStage).not.toHaveBeenCalled();
    });

    it('should return 400 when currentInterviewStep is missing from the body', async () => {
        const req = buildReq({ id: '1' }, { positionId: 5 });
        const { res, status, json } = buildRes();

        await updateCandidateStageController(req, res);

        expect(status).toHaveBeenCalledWith(400);
        expect(json).toHaveBeenCalledWith({
            error: 'positionId and currentInterviewStep are required',
        });
        expect(mockUpdateCandidateStage).not.toHaveBeenCalled();
    });

    it('should return 400 when both positionId and currentInterviewStep are missing', async () => {
        const req = buildReq({ id: '1' }, {});
        const { res, status, json } = buildRes();

        await updateCandidateStageController(req, res);

        expect(status).toHaveBeenCalledWith(400);
        expect(mockUpdateCandidateStage).not.toHaveBeenCalled();
    });

    it('should return 200 with the updated application on success', async () => {
        const updated = { id: 5, candidateId: 1, currentInterviewStep: 3 };
        mockUpdateCandidateStage.mockResolvedValue(updated as any);

        const req = buildReq({ id: '1' }, { positionId: 10, currentInterviewStep: 3 });
        const { res, status, json } = buildRes();

        await updateCandidateStageController(req, res);

        expect(mockUpdateCandidateStage).toHaveBeenCalledWith(1, 10, 3);
        expect(status).toHaveBeenCalledWith(200);
        expect(json).toHaveBeenCalledWith(updated);
    });

    it('should return 404 when the service throws "Application not found"', async () => {
        mockUpdateCandidateStage.mockRejectedValue(new Error('Application not found'));

        const req = buildReq({ id: '1' }, { positionId: 999, currentInterviewStep: 2 });
        const { res, status, json } = buildRes();

        await updateCandidateStageController(req, res);

        expect(status).toHaveBeenCalledWith(404);
        expect(json).toHaveBeenCalledWith({ error: 'Application not found' });
    });

    it('should return 404 when the service throws "Interview step not found"', async () => {
        mockUpdateCandidateStage.mockRejectedValue(new Error('Interview step not found'));

        const req = buildReq({ id: '1' }, { positionId: 5, currentInterviewStep: 999 });
        const { res, status, json } = buildRes();

        await updateCandidateStageController(req, res);

        expect(status).toHaveBeenCalledWith(404);
        expect(json).toHaveBeenCalledWith({ error: 'Interview step not found' });
    });

    it('should return 500 on an unexpected service error', async () => {
        mockUpdateCandidateStage.mockRejectedValue(new Error('Unexpected failure'));

        const req = buildReq({ id: '1' }, { positionId: 5, currentInterviewStep: 2 });
        const { res, status, json } = buildRes();

        await updateCandidateStageController(req, res);

        expect(status).toHaveBeenCalledWith(500);
        expect(json).toHaveBeenCalledWith({ error: 'Internal Server Error' });
    });
});
