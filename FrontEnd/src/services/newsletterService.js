import { API_ENDPOINTS, API_BASE_URL } from "../config/constants.js";

const NEWSLETTER_ENDPOINT =
  API_ENDPOINTS?.NEWSLETTER_SUBSCRIBE || `${API_BASE_URL}/newsletter/subscribe`;

/**
 * Subscribe an email address to the CookVerse newsletter
 *
 * @param {string} email
 * @returns {Promise<{ success: boolean, message: string, alreadySubscribed?: boolean }>}
 */
export async function subscribeToNewsletter(email) {
  try {
    const response = await fetch(NEWSLETTER_ENDPOINT, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ email: email ? email.trim() : "" }),
    });

    const data = await response.json();

    if (!response.ok) {
      return {
        success: false,
        message: data.message || "We couldn't complete your subscription right now. Please try again.",
      };
    }

    return {
      success: true,
      alreadySubscribed: !!data?.data?.alreadySubscribed,
      message: data.message || "You're on the list! 🎉",
    };
  } catch (_err) {
    return {
      success: false,
      message: "We couldn't complete your subscription right now. Please try again.",
    };
  }
}

export default {
  subscribeToNewsletter,
};
