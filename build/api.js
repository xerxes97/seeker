"use strict";
(() => {
  // src/api.ts
  var API_BASE_URL = "http://localhost:3000";
  var sendPostToAPI = async (postData) => {
    try {
      console.log({
        postId: postData.postId,
        text: postData.text,
        images: postData.images
      });
      return {
        isJobOffer: true,
        confidence: 0.8,
        data: {
          position: "Detected Position",
          company: "Company",
          location: "Remote",
          skills: ["JavaScript", "TypeScript"]
        },
        score: 0.75,
        missingSkills: ["React", "Node.js"]
      };
    } catch (error) {
      console.error("[JobDetector] API request failed:", error);
      return null;
    }
  };
})();
