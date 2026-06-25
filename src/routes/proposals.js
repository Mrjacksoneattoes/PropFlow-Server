import { Router } from "express";
import { env } from "../config/env.js";

const router = Router();

router.post("/generate-proposal", async (request, response, next) => {
  const { transcription } = request.body;

  if (typeof transcription !== "string" || !transcription.trim()) {
    response.status(400).json({
      message: "La transcription est obligatoire pour générer une proposition."
    });
    return;
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 45000);

  try {
    const makeResponse = await fetch(env.MAKE_WEBHOOK_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        transcription: transcription.trim(),
        source: "propflow"
      }),
      signal: controller.signal
    });

    const contentType = makeResponse.headers.get("content-type") ?? "";
    const payload = await makeResponse.text();

    if (!makeResponse.ok) {
      const error = new Error(
        payload || "Le webhook Make a refusé la génération."
      );
      error.statusCode = makeResponse.status;
      throw error;
    }

    response.json({
      markdown: normalizeMakeResponse(payload, contentType)
    });
  } catch (error) {
    if (error.name === "AbortError") {
      response.status(504).json({
        message: "Le webhook Make n'a pas répondu dans le délai imparti."
      });
      return;
    }

    next(error);
  } finally {
    clearTimeout(timeout);
  }
});

function normalizeMakeResponse(payload, contentType) {
  if (!contentType.includes("application/json")) {
    return payload;
  }

  try {
    const parsed = JSON.parse(payload);

    if (typeof parsed === "string") {
      return parsed;
    }

    return (
      parsed.markdown ??
      parsed.proposal ??
      parsed.text ??
      parsed.output ??
      JSON.stringify(parsed, null, 2)
    );
  } catch {
    return payload;
  }
}

export default router;

