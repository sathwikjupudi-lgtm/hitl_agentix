// ========================================
// 🔧 HUMAN-IN-THE-LOOP (RECTIFY FEATURE) — TypeScript Version
// ========================================

// --- Import/declare global variables & helper functions from script.js ---
declare let generatedCode: string;
declare const API_ENDPOINT: string;
declare function showError(message: string): void;
declare function showLoading(show: boolean): void;
declare function hideError(): void;
declare function displayCode(code: string): void;
declare function updatePreview(code: string): void;

// --- Types for the Foundry API ---
interface LLMMessage {
  role: 'system' | 'user';
  content: string;
}

interface LLMResponse {
  choices?: { message?: { content?: string } }[];
  error?: { message?: string };
}

// --- Show the HITL section button ---
export function showRectifyButton(): void {
  const section = document.getElementById("rectifySection") as HTMLElement | null;
  if (section) section.style.display = "block";
}

// --- Open the feedback popup ---
export function rectifyCode(): void {
  if (!generatedCode) {
    showError("No code available to improve.");
    return;
  }
  const popup = document.getElementById("rectifyPopup") as HTMLElement | null;
  if (popup) popup.style.display = "flex";
}

// --- Submit human feedback and call API ---
export async function submitRectification(): Promise<void> {
  const inputEl = document.getElementById("rectifyInput") as HTMLTextAreaElement | null;
  if (!inputEl) return;

  const feedback = inputEl.value.trim();
  if (!feedback) {
    showError("Please describe what to fix.");
    return;
  }

  const popup = document.getElementById("rectifyPopup") as HTMLElement | null;
  if (popup) popup.style.display = "none";

  showLoading(true);
  hideError();

  try {
    const payload = {
      model: "gpt-4o-mini",
      messages: [
        {
          role: "system",
          content:
            "You are an expert web developer. Based on the user's feedback, refine or fix the provided HTML code. Return only the full improved HTML."
        },
        { role: "user", content: `Existing code:\n${generatedCode}` },
        { role: "user", content: `Human feedback:\n${feedback}` }
      ] as LLMMessage[],
      temperature: 0.6
    };

    const response = await fetch(API_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify(payload)
    });

    const data: LLMResponse = await response.json();

    const code = data.choices?.[0]?.message?.content?.trim();
    if (!code) throw new Error("No improved code received.");

    const cleanedCode = code.replace(/```html\n?/g, "").replace(/```\n?/g, "");
    generatedCode = cleanedCode;

    displayCode(cleanedCode);
    updatePreview(cleanedCode);
    showError("✅ Code improved based on your feedback!");
  } catch (err: any) {
    showError("Failed to refine code: " + err.message);
  } finally {
    showLoading(false);
  }
}

// --- Close feedback popup ---
export function closeRectifyPopup(): void {
  const popup = document.getElementById("rectifyPopup") as HTMLElement | null;
  if (popup) popup.style.display = "none";
}
