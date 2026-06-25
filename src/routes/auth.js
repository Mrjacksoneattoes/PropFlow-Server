import { Router } from "express";
import { createSupabaseServerClient } from "../lib/supabaseClient.js";

const router = Router();

router.post("/signup", async (request, response) => {
  const validationError = validateCredentials(request.body);

  if (validationError) {
    response.status(400).json({ message: validationError });
    return;
  }

  const { email, password } = request.body;

  try {
    const supabase = createSupabaseServerClient();
    const { data, error } = await supabase.auth.signUp({
      email: email.trim(),
      password
    });

    if (error) {
      response.status(error.status ?? 400).json({ message: error.message });
      return;
    }

    response.status(201).json({
      user: data.user,
      session: data.session,
      message: data.session
        ? "Compte créé et session ouverte."
        : "Compte créé. Vérifiez votre email si la confirmation est activée."
    });
  } catch (error) {
    sendSupabaseRequestFailure(response, error);
  }
});

router.post("/login", async (request, response) => {
  const validationError = validateCredentials(request.body);

  if (validationError) {
    response.status(400).json({ message: validationError });
    return;
  }

  const { email, password } = request.body;

  try {
    const supabase = createSupabaseServerClient();
    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password
    });

    if (error) {
      response.status(error.status ?? 401).json({ message: error.message });
      return;
    }

    response.json({
      user: data.user,
      session: data.session,
      message: "Connexion réussie."
    });
  } catch (error) {
    sendSupabaseRequestFailure(response, error);
  }
});

router.post("/logout", async (request, response) => {
  const accessToken = getBearerToken(request.headers.authorization);

  if (!accessToken) {
    response.json({ success: true });
    return;
  }

  try {
    const supabase = createSupabaseServerClient(accessToken);
    const { error } = await supabase.auth.signOut();

    if (error) {
      response.status(error.status ?? 400).json({ message: error.message });
      return;
    }

    response.json({ success: true });
  } catch (error) {
    sendSupabaseRequestFailure(response, error);
  }
});

function validateCredentials(body) {
  if (!body || typeof body !== "object") {
    return "Email et mot de passe obligatoires.";
  }

  if (typeof body.email !== "string" || !body.email.trim()) {
    return "Email obligatoire.";
  }

  if (typeof body.password !== "string" || body.password.length < 6) {
    return "Le mot de passe doit contenir au moins 6 caractères.";
  }

  return "";
}

function getBearerToken(authorizationHeader) {
  if (!authorizationHeader?.startsWith("Bearer ")) {
    return "";
  }

  return authorizationHeader.slice("Bearer ".length).trim();
}

function sendSupabaseRequestFailure(response, error) {
  console.error("Supabase auth request failed:", error);
  response.status(502).json({
    message:
      "Le serveur local n'a pas pu contacter Supabase. Vérifiez la connexion du backend et les variables SUPABASE_URL/SUPABASE_ANON_KEY."
  });
}

export default router;
