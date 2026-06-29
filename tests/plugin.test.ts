import { afterEach, describe, expect, it, vi } from "vitest";
import Plugin from "../index";

describe("ChatgptBotProfiles", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("creates one bot reply for a matching mention", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ choices: [{ message: { content: "A concise bot reply." } }] })
    }));

    const createCommentAsBot = vi.fn().mockResolvedValue({ id: "bot-comment-1" });
    const plugin = new Plugin({
      scope: "FORUM",
      settings: {
        botName: "chatgpt-bot",
        profiles: [{ id: "general", displayName: "General", prompt: "Reply helpfully." }]
      },
      secrets: { server: { OPENAI_API_KEY: "sk-test-key-12345" }, forum: {} },
      storeFlag: vi.fn(),
      log: vi.fn(),
      createCommentAsBot
    });

    const result = await plugin.handleEvent({
      type: "comment.created",
      payload: {
        commentId: "comment-1",
        commentText: "/bot/chatgpt-bot what do you think?",
        botMentions: [{ handle: "chatgpt-bot", profileId: "general", raw: "/bot/chatgpt-bot" }]
      }
    });

    expect(result.success).toBe(true);
    expect(createCommentAsBot).toHaveBeenCalledWith(expect.objectContaining({
      text: "A concise bot reply.",
      botName: "chatgpt-bot",
      profileId: "general",
      parentCommentId: "comment-1"
    }));
  });
});
