import { corsHeaders } from "../_shared/cors.ts";
import { authenticateAdminRequest } from "../_shared/auth.ts";
import { errorResponse, successResponse } from "../_shared/response.ts";

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  if (req.method !== "POST" && req.method !== "GET") {
    return errorResponse("Method not allowed", 405);
  }

  const auth = await authenticateAdminRequest(req);
  if (!auth.authenticated) {
    return errorResponse(auth.error, auth.status);
  }

  return successResponse({ admin: true, user_id: auth.user_id });
});
