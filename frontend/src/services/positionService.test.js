import axios from 'axios';
import { positionService } from './positionService';

jest.mock('axios');

describe('positionService', () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  it('getInterviewFlow calls GET /position/:id/interviewflow and unwraps the double-nested interviewFlow response', async () => {
    const inner = { positionName: 'Senior backend engineer', interviewFlow: { interviewSteps: [] } };
    axios.get.mockResolvedValueOnce({ data: { interviewFlow: inner } });

    const result = await positionService.getInterviewFlow(1);

    expect(axios.get).toHaveBeenCalledWith('http://localhost:3010/position/1/interviewflow');
    expect(result).toEqual(inner);
  });

  it('getCandidates calls GET /position/:id/candidates and returns response data', async () => {
    const data = [{ fullName: 'Jane Smith', currentInterviewStep: 'Technical Interview', averageScore: 4 }];
    axios.get.mockResolvedValueOnce({ data });

    const result = await positionService.getCandidates(1);

    expect(axios.get).toHaveBeenCalledWith('http://localhost:3010/position/1/candidates');
    expect(result).toEqual(data);
  });

  it('getInterviewFlow throws a distinct "not found" error on a 404 response', async () => {
    axios.get.mockRejectedValueOnce({ response: { status: 404 } });

    await expect(positionService.getInterviewFlow(999)).rejects.toThrow('Position not found');
  });

  it('getInterviewFlow throws a generic error (not "not found") on a non-404 failure', async () => {
    axios.get.mockRejectedValueOnce({ response: { status: 500 } });

    await expect(positionService.getInterviewFlow(1)).rejects.toThrow('Error retrieving interview flow');
  });

  it('getInterviewFlow throws a generic error on a network failure with no response', async () => {
    axios.get.mockRejectedValueOnce(new Error('Network Error'));

    await expect(positionService.getInterviewFlow(1)).rejects.toThrow('Error retrieving interview flow');
  });
});
