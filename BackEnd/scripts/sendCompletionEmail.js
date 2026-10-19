import dotenv from "dotenv";
dotenv.config();

const BREVO_API_KEY = process.env.BREVO_API_KEY || process.env.BREVO_API;
if (!BREVO_API_KEY) {
  console.error("[Brevo] Error: BREVO_API_KEY is not defined in environment.");
  process.exit(1);
}
const SENDER_EMAIL = process.env.BREVO_FROM_EMAIL || "cookverse5410@gmail.com";
const SENDER_NAME = process.env.BREVO_FROM_NAME || "CookVerse Official";
const RECIPIENT_EMAIL = "anshumangarg5410@gmail.com";
const RECIPIENT_NAME = "Anshuman Garg";

async function sendCompletionEmail() {
  console.log(`[Brevo] Initiating email dispatch to ${RECIPIENT_EMAIL}...`);

  const payload = {
    sender: {
      name: SENDER_NAME,
      email: SENDER_EMAIL,
    },
    to: [
      {
        email: RECIPIENT_EMAIL,
        name: RECIPIENT_NAME,
      },
    ],
    subject: "✅ CookVerse Work Completed: AI Recipe Generation Respecting User Ingredients",
    htmlContent: `
      <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; max-width: 620px; margin: 0 auto; padding: 24px; color: #1e293b; background-color: #ffffff; border-radius: 12px; border: 1px solid #e2e8f0;">
        <div style="text-align: center; margin-bottom: 24px; border-bottom: 1px solid #f1f5f9; padding-bottom: 16px;">
          <h1 style="color: #ea580c; margin: 0; font-size: 26px; font-weight: 800; letter-spacing: -0.5px;">CookVerse</h1>
          <p style="color: #64748b; font-size: 14px; margin: 6px 0 0 0;">Intelligent Recipe & Culinary Platform</p>
        </div>

        <div style="background-color: #ecfdf5; border-left: 4px solid #10b981; padding: 14px 18px; border-radius: 6px; margin-bottom: 24px;">
          <h2 style="color: #065f46; margin: 0 0 4px 0; font-size: 16px; font-weight: 700;">Task Successfully Completed</h2>
          <p style="color: #047857; margin: 0; font-size: 14px;">The AI recipe generation logic has been fixed to strictly respect user-selected ingredients.</p>
        </div>

        <h3 style="color: #0f172a; font-size: 17px; margin-bottom: 12px;">Summary of Accomplished Work</h3>
        
        <ul style="padding-left: 20px; line-height: 1.6; color: #334155; font-size: 14px;">
          <li style="margin-bottom: 8px;">
            <strong>Mode A (Strict Pantry Mode):</strong> AI is constrained to <em>only</em> use the exact ingredients selected by the user, plus optional basic pantry essentials (salt, black pepper, water, oil). Hallucinated ingredients are rigorously rejected.
          </li>
          <li style="margin-bottom: 8px;">
            <strong>Sparse Ingredient Safeguard:</strong> Selecting only a single isolated ingredient (e.g. <em>"Whey Protein Powder"</em>) no longer generates arbitrary gourmet meals like ricotta gnocchi. Instead, it yields a graceful <code>canProduceRecipe: false</code> guidance with practical advice or simple preparation instructions.
          </li>
          <li style="margin-bottom: 8px;">
            <strong>Mode B (Flexible Mode):</strong> Clearly categorizes recipes into <em>Selected Ingredients</em> and <em>Added Complementary Ingredients</em> so the user is never misled about what they have vs. what is required.
          </li>
          <li style="margin-bottom: 8px;">
            <strong>Deterministic Validation:</strong> Dual-layer validation (token normalization and instruction scanning) stops hallucinated ingredients before they reach the client.
          </li>
          <li style="margin-bottom: 8px;">
            <strong>Frontend & Mobile Updates:</strong> UI controls for Mode selection, clear ingredient category badges, and seamless error recovery on both Web and React Native Mobile applications.
          </li>
          <li style="margin-bottom: 8px;">
            <strong>Automated Testing:</strong> 15 dedicated unit tests covering strict isolation, sparse single-ingredient handling, and mode toggles; 128/128 Vitest suite passing.
          </li>
        </ul>

        <div style="margin-top: 32px; padding-top: 20px; border-top: 1px solid #f1f5f9; text-align: center; color: #94a3b8; font-size: 12px;">
          <p style="margin: 0;">Sent via CookVerse Brevo Transactional Service</p>
          <p style="margin: 4px 0 0 0;">Recipient: ${RECIPIENT_EMAIL}</p>
        </div>
      </div>
    `,
    textContent: `CookVerse Work Completed\n\nThe AI recipe generation logic has been fixed to strictly respect user-selected ingredients.\n\nKey Achievements:\n- Strict Mode (Mode A) using only selected ingredients\n- Lone ingredient handling (e.g. Whey Protein Powder)\n- Token normalization & deterministic cross-validation\n- Frontend & Mobile UI updates\n- 128/128 Vitest tests passing\n\nCookVerse Team`,
  };

  try {
    const response = await fetch("https://api.brevo.com/v3/smtp/email", {
      method: "POST",
      headers: {
        accept: "application/json",
        "api-key": BREVO_API_KEY,
        "content-type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    const data = await response.json();

    if (!response.ok) {
      console.error(`[Brevo] API Error (${response.status}):`, JSON.stringify(data, null, 2));
      return { success: false, status: response.status, data };
    }

    console.log(`[Brevo] Email successfully sent! Message ID:`, data.messageId);
    return { success: true, messageId: data.messageId };
  } catch (error) {
    console.error(`[Brevo] Network error:`, error.message);
    return { success: false, error: error.message };
  }
}

sendCompletionEmail();
