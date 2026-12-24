import assert from "node:assert/strict";
import test, { after, before } from "node:test";
import { createServer } from "vite";
import { fileURLToPath } from "node:url";
import { resolve } from "node:path";

const projectRoot = resolve(fileURLToPath(new URL("..", import.meta.url)));
const originalFetch = globalThis.fetch;
let vite;
let api;
let format;

before(async () => {
  vite = await createServer({
    configFile: resolve(projectRoot, "vite.config.ts"),
    configLoader: "runner",
    cacheDir: resolve(projectRoot, "node_modules/.vite-api-error-tests"),
    appType: "custom",
    logLevel: "silent",
    server: { middlewareMode: true },
  });
  api = await vite.ssrLoadModule("/src/services/api.ts");
  format = await vite.ssrLoadModule("/src/adventure/adventureFormat.ts");
});

after(async () => {
  globalThis.fetch = originalFetch;
  await vite?.close();
});

function problem(status, detail) {
  return new Response(JSON.stringify({ type: "https://api.pomodoro-focus.com/errors/service-unavailable", title: "x", status, detail }), {
    status,
    headers: { "content-type": "application/problem+json" },
  });
}

test("an English 503 detail from the AI routes reaches the page in Vietnamese", async () => {
  globalThis.fetch = async () => problem(503, "Gemini is not configured");
  await assert.rejects(api.post("/ai/guest/quiz/generate", {}, false), (error) => {
    assert.equal(error.status, 503);
    assert.doesNotMatch(error.message, /Gemini is not configured/u);
    assert.match(error.message, /thử lại/u);
    return true;
  });
});

test("only Vietnamese server messages reach the page", () => {
  assert.equal(api.problemMessage(504, "Tạo câu hỏi mất quá nhiều thời gian. Hãy thử lại."), "Tạo câu hỏi mất quá nhiều thời gian. Hãy thử lại.");
  assert.equal(api.problemMessage(400, "Goal is required"), "Không thực hiện được yêu cầu. Hãy thử lại.");
  assert.equal(api.problemMessage(400, JSON.stringify([{ message: "Điểm không hợp lệ." }], null, 2)), "Không thực hiện được yêu cầu. Hãy thử lại.");
  assert.equal(api.problemMessage(409, "Lời giải đang được tạo. Hãy thử lại sau."), "Lời giải đang được tạo. Hãy thử lại sau.");
  assert.equal(api.problemMessage(409, "Unique constraint failed"), "Dữ liệu đã thay đổi hoặc đã có sẵn. Hãy tải lại rồi thử lại.");
  assert.equal(api.problemMessage(429, "Rate limit exceeded, retry in 1 minute"), "Bạn thao tác quá nhiều lần. Hãy chờ một lát rồi thử lại.");
  assert.equal(api.problemMessage(429, "Đã hết lượt dùng AI hôm nay. Hãy thử lại vào ngày mai."), "Đã hết lượt dùng AI hôm nay. Hãy thử lại vào ngày mai.");
  assert.match(api.problemMessage(500, "Study exercise data is unavailable"), /HTTP 500/u);
  assert.equal(api.problemMessage(502, undefined), "Máy chủ tạm thời không phản hồi (HTTP 502). Hãy thử lại sau.");
});

test("focus time under a minute is shown in seconds, not as 0 phút", () => {
  assert.equal(format.focusDuration(59), "59 giây");
  assert.equal(format.focusDuration(0), "0 giây");
  assert.equal(format.focusDuration(60), "1 phút");
  assert.equal(format.focusDuration(1499), "24 phút");
  assert.equal(format.focusDuration(-5), "0 giây");
});
