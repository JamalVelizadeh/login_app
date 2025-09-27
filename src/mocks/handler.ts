import { http, HttpResponse } from "msw";

export const handlers = [
  http.post("/api/auth/login", async ({ request }) => {
    const { email, password } = await request.json();

    if (email === "moscow@gmail.com" && password === "qwerty123") {
      return HttpResponse.json({
        user: {
          id: 1,
          name: "Jamal",
          email: "admin@example.com",
          role: "admin",
        },
        code: Math.floor(Math.random() * 1000000),
        token: "mock-jwt-token-12345",

        expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
      });
    }

    return HttpResponse.json({ error: "Invalid credentials" }, { status: 401 });
  }),
  http.get("/api/auth/code", async () => {
    const code = Math.floor(Math.random() * 1000000);

    return HttpResponse.json({
      code,
      expiresAt: new Date(Date.now() + 3 * 60 * 1000).toISOString(),
    });
  }),
];
