import axios from 'axios';
import { candidateService } from './candidateService';

jest.mock('axios');

describe('candidateService.updateCandidateStage', () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  it('calls PUT /candidates/:id with applicationId and currentInterviewStep', async () => {
    const data = { message: 'Candidate stage updated successfully', data: { id: 1, currentInterviewStep: 3 } };
    axios.put.mockResolvedValueOnce({ data });

    const result = await candidateService.updateCandidateStage(1, 10, 3);

    expect(axios.put).toHaveBeenCalledWith('http://localhost:3010/candidates/1', {
      applicationId: 10,
      currentInterviewStep: 3,
    });
    expect(result).toEqual(data);
  });

  it('throws on request failure', async () => {
    axios.put.mockRejectedValueOnce(new Error('network error'));

    await expect(candidateService.updateCandidateStage(1, 10, 3)).rejects.toThrow();
  });
});
