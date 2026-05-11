export interface CreatePostDto {
  postId: string;
  text: string;
  images?: string[];
}

export interface JobExtractionResult {
  postId: string;
  is_job: boolean;
  position: string | null;
  company: string | null;
  location: string | null;
  modality: string | null;
  seniority: string | null;
  salary: {
    min: number | null;
    max: number | null;
    currency: string | null;
    period: string | null;
  } | null;
  technologies: string[];
}

export const sendPostsToAPI = async (posts: CreatePostDto[]): Promise<JobExtractionResult[] | null> => {
  try {
    console.log('[JobDetector] Sending posts via background:', posts);

    return new Promise((resolve, reject) => {
      chrome.runtime.sendMessage(
        { type: 'SEND_POSTS', posts },
        (response) => {
          if (chrome.runtime.lastError) {
            console.error('[JobDetector] Runtime error:', chrome.runtime.lastError);
            reject(new Error(chrome.runtime.lastError.message));
            return;
          }

          if (response?.success) {
            resolve(response.data);
          } else {
            reject(new Error(response?.error || 'Unknown error'));
          }
        }
      );
    });
  } catch (error) {
    console.error('[JobDetector] API request failed:', error);
    return null;
  }
};
