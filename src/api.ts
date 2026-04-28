export interface ApiPostPayload {
  postId: string;
  text: string;
  images: string[];
}

export interface JobOfferData {
  position?: string;
  company?: string;
  skills?: string[];
  location?: string;
}

export interface ApiResponse {
  isJobOffer: boolean;
  confidence: number;
  data?: JobOfferData;
  score?: number;
  missingSkills?: string[];
}

export const API_BASE_URL = 'http://localhost:3000';

export const sendPostToAPI = async (postData: ApiPostPayload): Promise<ApiResponse | null> => {
  try {
    console.log(({
        postId: postData.postId,
        text: postData.text,
        images: postData.images
      }))
    // const response = await fetch(`${API_BASE_URL}/posts`, {
    //   method: 'POST',
    //   headers: {
    //     'Content-Type': 'application/json'
    //   },
    //   body: JSON.stringify({
    //     postId: postData.postId,
    //     text: postData.text,
    //     images: postData.images
    //   })
    // });

    // if (!response.ok) {
    //   throw new Error(`API error: ${response.status}`);
    // }

    // return await response.json();
    return {
      isJobOffer: true,
      confidence: 0.8,
      data: {
        position: 'Detected Position',
        company: 'Company',
        location: 'Remote',
        skills: ['JavaScript', 'TypeScript']
      },
      score: 0.75,
      missingSkills: ['React', 'Node.js']
    };
  } catch (error) {
    console.error('[JobDetector] API request failed:', error);
    return null;
  }
};
