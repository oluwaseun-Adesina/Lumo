// import { beforeEach, describe } from "node:test";
import { beforeEach, describe, it, expect } from "@jest/globals";

import { api, resetDB } from "./setup";

describe("Auth Module", () => {
  const testUser = {
    email: "yisekad451@dextrago.com",
    password: "password123",
    name: "Seun Adesina",
    currency: "NGN",
  };

  beforeEach(async () => {
    await resetDB();
  });

  it("should sign up a user and auto-create a wallet", async () => {
    const res = await api.post("/api/auth/signup").send(testUser);

    expect(res.status).toBe(201);
    expect(res.headers["content-type"]).toMatch(/application\/json/);
    expect(res.body).toHaveProperty("token");
    expect(res.body.user.email).toBe(testUser.email);

    const walletRes = await api
      .get("/api/wallets")
      .set("Authorization", `Bearer ${res.body.token}`);
    expect(walletRes.status).toBe(200);
    expect(walletRes.body.wallets.length).toBe(1);
    expect(walletRes.body.wallets[0].currency).toBe(testUser.currency);
  });

  it("Should not sign up a user with an existing email", async () => {
    await api.post("/api/auth/signup").send(testUser);
    const res = await api.post("/api/auth/signup").send(testUser);

    expect(res.status).toBe(409);
    expect(res.headers["content-type"]).toMatch(/application\/json/);
    expect(res.body).toHaveProperty("error");
    expect(res.body.error).toMatch("User already exists");
  });

  it("should login a user with correct credential", async () => {
    await api.post("/api/auth/signup").send(testUser);
    const res = await api.post("/api/auth/login").send({
      email: testUser.email,
      password: testUser.password,
    });

    expect(res.status).toBe(200);
    expect(res.headers["content-type"]).toMatch(/application\/json/);
    expect(res.body).toHaveProperty("token");
    expect(res.body.user.email).toBe(testUser.email);
  });

  it("should not login a user with incorrect password", async () => {
    await api.post("/api/auth/signup").send(testUser);
    const res = await api.post("/api/auth/login").send({
      email: testUser.email,
      password: "wrongpassword",
    });

    expect(res.status).toBe(401);
    expect(res.headers["content-type"]).toMatch(/application\/json/);
    expect(res.body).toHaveProperty("error");
    expect(res.body.error).toBe("Invalid email or password");
  });

  it("should get user profile when authenticated", async () => {
    const signupRes = await api.post("/api/auth/signup").send(testUser);

    const res = await api
      .get("/api/profile")
      .set("Authorization", `Bearer ${signupRes.body.token}`);

    expect(res.status).toBe(200);
    expect(res.headers["content-type"]).toMatch(/application\/json/);
    expect(res.body.email).toBe(testUser.email);
  });

  it("should not get user profile when not authenticated", async () => {
    const res = await api.get("/api/profile");

    expect(res.status).toBe(401);
    expect(res.headers["content-type"]).toMatch(/application\/json/);
    expect(res.body).toHaveProperty("error");
    expect(res.body.error).toBe("Not authorized");
  });

  it("should reject profile access with invalid token", async () => {
    const res = await api
      .get("/api/auth/profile")
      .set("Authorization", "Bearer faketoken123");

    expect(res.status).toBe(401);
    expect(res.body.error).toMatch(/invalid token/i);
  });
});
