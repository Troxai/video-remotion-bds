/**
 * Step 2: GPT Script Generator
 *
 * Reads article.json + PROMPT_4o_mini.md → calls LLM → outputs VideoScript JSON.
 * Supports both standard models (gpt-4o-mini) and reasoning models (o4-mini, o3, o1).
 * Includes validation, repair, and single retry on failure.
 */
import OpenAI from "openai";
import * as fs from "node:fs";
import * as path from "node:path";
import {
  loadEnv,
  getModel,
  isReasoningModel,
  loadJson,
  saveJson,
  logStep,
  logSuccess,
  logError,
  logWarn,
  validateScript,
  repairScript,
} from "./utils.js";
import type { VideoScript } from "../remotion-redesign-new/src/types/index.js";

// ─── Prompt loading ────────────────────────────────────────

function loadPromptTemplate(): { system: string; userTemplate: string } {
  // Try root first, then remotion-redesign-new/
  let promptPath = path.resolve(process.cwd(), "PROMPT_4o_mini.md");
  if (!fs.existsSync(promptPath)) {
    promptPath = path.resolve(process.cwd(), "remotion-redesign-new", "PROMPT_4o_mini.md");
  }
  const raw = fs.readFileSync(promptPath, "utf-8");

  // Extract system prompt: everything between first ``` and its closing ``` after "SYSTEM PROMPT"
  const sysMatch = raw.match(/## SYSTEM PROMPT[\s\S]*?\n```\n([\s\S]*?)\n```/);
  if (!sysMatch) {
    throw new Error("Could not parse system prompt from PROMPT_4o_mini.md");
  }
  const system = sysMatch[1].trim();

  // Extract user template from the USER PROMPT section
  const userMatch = raw.match(/## USER PROMPT[\s\S]*?\n```\n([\s\S]*?)\n```/);
  if (!userMatch) {
    throw new Error("Could not parse user prompt from PROMPT_4o_mini.md");
  }
  const userTemplate = userMatch[1].trim();

  return { system, userTemplate };
}

// ─── GPT calling ───────────────────────────────────────────

async function generateScript(
  client: OpenAI,
  model: string,
  systemPrompt: string,
  userMessage: string,
): Promise<string> {
  const isReasoning = isReasoningModel(model);

  const params: OpenAI.Chat.Completions.ChatCompletionCreateParamsNonStreaming = {
    model,
    messages: [
      { role: "system", content: systemPrompt },
      { role: "user", content: userMessage },
    ],
  };

  if (isReasoning) {
    // Reasoning models: no temperature, use max_completion_tokens
    params.max_completion_tokens = 16384;
    // o4-mini supports json_object response_format
    params.response_format = { type: "json_object" };
  } else {
    params.temperature = 0.4;
    params.max_completion_tokens = 16384;
    params.response_format = { type: "json_object" };
  }

  const response = await client.chat.completions.create(params);

  const content = response.choices[0]?.message?.content;
  if (!content) {
    throw new Error("LLM returned empty response");
  }

  // Track token usage
  const usage = response.usage;
  if (usage) {
    console.log(`   Tokens: ${usage.prompt_tokens} in / ${usage.completion_tokens} out`);
  }

  return content;
}

function parseJsonResponse(raw: string): unknown {
  // Strip markdown code fences if present
  let cleaned = raw.trim();
  if (cleaned.startsWith("```")) {
    cleaned = cleaned.replace(/^```(?:json)?\s*\n?/, "").replace(/\n?```\s*$/, "");
  }
  try {
    return JSON.parse(cleaned);
  } catch {
    // Try to find JSON object in the text
    const objMatch = cleaned.match(/\{[\s\S]*\}/);
    if (objMatch) {
      return JSON.parse(objMatch[0]);
    }
    throw new Error("No valid JSON found in LLM response");
  }
}

// ─── Main ──────────────────────────────────────────────────

async function main(): Promise<void> {
  loadEnv();

  const args = process.argv.slice(2);
  const inIdx = args.indexOf("--in");
  const inPath = inIdx !== -1 && args[inIdx + 1] ? args[inIdx + 1] : "pipeline-output/article.json";
  const outIdx = args.indexOf("--out");
  const outPath = outIdx !== -1 && args[outIdx + 1]
    ? args[outIdx + 1]
    : "pipeline-output/script-gpt.json";

  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    logError("OPENAI_API_KEY environment variable is not set");
    process.exit(1);
  }

  const model = getModel();

  logStep("gpt", "Loading article and prompt template...");
  const article = loadJson<{ title: string; content: string }>(inPath);
  const { system, userTemplate } = loadPromptTemplate();

  const userMessage = userTemplate
    .replace("{{TITLE}}", article.title)
    .replace("{{CONTENT}}", article.content);

  logStep("gpt", `Model: ${model} ${isReasoningModel(model) ? "(reasoning)" : "(standard)"}`);
  logStep("gpt", `Article: ${article.title.slice(0, 100)}`);
  logStep("gpt", `Content: ${article.content.length} chars`);
  logStep("gpt", "Calling LLM...");

  const client = new OpenAI({ apiKey });

  let script: VideoScript;
  let attempt = 0;
  const maxAttempts = isReasoningModel(model) ? 1 : 2; // reasoning models don't need temp retry

  while (attempt < maxAttempts) {
    attempt++;
    try {
      const raw = await generateScript(client, model, system, userMessage);
      const parsed = parseJsonResponse(raw);

      // Repair common issues
      script = repairScript(parsed);

      // Validate
      const errors = validateScript(script);
      if (errors.length === 0) {
        logSuccess(`Script generated (attempt ${attempt})`);
        break;
      }

      if (attempt < maxAttempts) {
        logWarn(`Validation issues (attempt ${attempt}): ${errors.join("; ")}`);
        logStep("gpt", "Retrying...");
      } else {
        logWarn(`Validation issues persist: ${errors.join("; ")}`);
        logStep("gpt", "Proceeding with repaired script...");
      }
    } catch (err) {
      if (attempt < maxAttempts) {
        logWarn(`LLM call failed: ${(err as Error).message}. Retrying...`);
      } else {
        throw err;
      }
    }
  }

  // Save
  saveJson(outPath, script!);
  logSuccess(`Saved script → ${outPath}`);
  console.log(`   Title: ${script!.title}`);
  console.log(`   Angle: ${script!.angle}`);
  console.log(`   Segments: ${script!.segments.length}`);
  console.log(`   Total duration: ${script!.totalDuration}s`);
}

main().catch((err) => {
  logError(`Unhandled: ${err.message}`);
  process.exit(2);
});
