import { afterEach, expect, it } from "vitest";
import { Prisma, type PrismaClient } from "@prisma/client";
import type { Redis } from "ioredis";
import RedisMock from "ioredis-mock";
import { buildApp } from "../src/app.js";

let close: (() => Promise<void>) | undefined;
afterEach(async () => {
  await close?.();
  close = undefined;
});

async function register(user: { findUnique: () => Promise<unknown>; create: () => Promise<unknown> }) {
  const redis = new RedisMock();
  const app = await buildApp({ db: { user } as unknown as PrismaClient, redis: redis as unknown as Redis, logger: false });
  close = async () => { await app.close(); redis.disconnect(); };
  return app.inject({
    method: "POST", url: "/api/v1/auth/register",
    payload: { email: "learner@example.com", name: "Người học", password: "Synthetic1!" },
  });
}

it("sends the specific reason when the API rejects a conflict", async () => {
  const response = await register({
    findUnique: async () => ({ id: "existing" }),
    create: async () => { throw new Error("must not be reached"); },
  });
  expect(response.statusCode, response.body).toBe(409);
  expect(response.json().detail).toBe("Email này đã được đăng ký. Hãy đăng nhập hoặc dùng email khác.");
});

it("keeps database conflict details private", async () => {
  // Two sign-ups can pass the lookup together; the second then hits the unique key.
  const response = await register({
    findUnique: async () => null,
    create: async () => {
      throw new Prisma.PrismaClientKnownRequestError("Unique constraint failed on the fields: (`email`)", {
        code: "P2002", clientVersion: "test", meta: { target: ["email"] },
      });
    },
  });
  expect(response.statusCode, response.body).toBe(409);
  expect(response.json().detail).toBe("Dữ liệu đã thay đổi hoặc đã có sẵn. Hãy tải lại rồi thử lại.");
  expect(response.body).not.toMatch(/constraint|email|P2002/iu);
});
