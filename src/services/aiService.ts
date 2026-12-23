interface GenerateDescriptionResponse {
  text?: string;
  error?: string;
}

const API_URL = 'http://localhost:5001/api/generate-description';

// The AI call normally takes a few seconds; past this something is stuck.
const REQUEST_TIMEOUT_MS = 60_000;

/**
 * Sends a title to the local API server to generate an eBay item description.
 * The server looks up verified card facts (Pokemon TCG / One Piece TCG APIs)
 * before prompting the AI, so the description stays grounded in real card data.
 * It also detects a playset size (e.g. "X3 Playset") straight from the title.
 * @param title The title of the item being sold.
 * @returns A promise resolving to the description text.
 * @throws Error with a message that is safe to show to the user when the
 * server is unreachable, times out, responds with an error, or returns no text.
 */
export const generateAiDescription = async (title: string): Promise<string> => {
  let response: Response;
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    response = await fetch(API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title }),
      signal: controller.signal
    });
  } catch {
    if (controller.signal.aborted) {
      throw new Error(
        `The description server took longer than ${
          REQUEST_TIMEOUT_MS / 1000
        } seconds to respond. Please try again.`
      );
    }

    throw new Error("Couldn't reach the server. Make sure the backend is running and try again.");
  } finally {
    // The timer only covers waiting for the response itself, not reading its
    // body below.
    clearTimeout(timeoutId);
  }

  // The server sends JSON for both success and errors, but a crash or proxy
  // could send something else, so don't let a parse failure hide the status.
  const data: GenerateDescriptionResponse | null = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(data?.error || `The description server failed (status ${response.status}).`);
  }

  const text = data?.text?.trim();

  if (!text) {
    throw new Error('The AI returned an empty description. Please try again.');
  }

  return text;
};
