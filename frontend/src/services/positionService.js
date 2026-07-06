import axios from 'axios';

const API_BASE_URL = 'http://localhost:3010';

export const positionService = {
    getInterviewFlow: async (positionId) => {
        try {
            const response = await axios.get(`${API_BASE_URL}/position/${positionId}/interviewflow`);
            // Backend wraps the already-named `interviewFlow` service result in another
            // `{ interviewFlow }` key (positionController.ts:22) - unwrap it here so
            // callers get { positionName, interviewFlow: { interviewSteps } } directly.
            return response.data.interviewFlow;
        } catch (error) {
            console.error('Error retrieving interview flow:', error);
            if (error.response && error.response.status === 404) {
                throw new Error('Position not found');
            }
            throw new Error('Error retrieving interview flow');
        }
    },

    getCandidates: async (positionId) => {
        try {
            const response = await axios.get(`${API_BASE_URL}/position/${positionId}/candidates`);
            return response.data;
        } catch (error) {
            console.error('Error retrieving candidates:', error);
            throw new Error('Error retrieving candidates');
        }
    },
};
