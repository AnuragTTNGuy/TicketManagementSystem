#!/usr/bin/env node

import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(__dirname, "..");
const outputDir = path.join(projectRoot, ".cursor-prompt-history");
const cursorProjectDir = path.join(
  process.env.HOME ?? "",
  ".cursor/projects/Users-anuragparihar-Documents-NestJS/agent-transcripts",
);

function extractText(content) {
  if (!Array.isArray(content)) {
    return "";
  }

  return content
    .filter((item) => item?.type === "text" && typeof item.text === "string")
    .map((item) => item.text)
    .join("\n")
    .trim();
}

function extractUserQuery(text) {
  const match = text.match(/<user_query>\s*([\s\S]*?)\s*<\/user_query>/);
  return match ? match[1].trim() : text;
}

function summarizeToolUses(content) {
  if (!Array.isArray(content)) {
    return [];
  }

  return content
    .filter((item) => item?.type === "tool_use")
    .map((item) => `- Tool: \`${item.name}\``);
}

function parseTranscript(filePath) {
  const lines = readFileSync(filePath, "utf8")
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);

  const entries = [];

  for (const line of lines) {
    try {
      const record = JSON.parse(line);
      const role = record.role;
      const text = extractText(record.message?.content);

      if (!text && role !== "assistant") {
        continue;
      }

      const tools = summarizeToolUses(record.message?.content);

      entries.push({
        role,
        text,
        tools,
      });
    } catch {
      // Skip malformed lines.
    }
  }

  return entries;
}

function toMarkdown(title, sourcePath, entries) {
  const lines = [
    `# ${title}`,
    "",
    `Exported from: \`${sourcePath}\``,
    `Exported at: ${new Date().toISOString()}`,
    "",
    "---",
    "",
  ];

  let turn = 0;

  for (const entry of entries) {
    if (entry.role === "user") {
      turn += 1;
      lines.push(`## User ${turn}`);
      lines.push("");
      lines.push(extractUserQuery(entry.text));
      lines.push("");
      continue;
    }

    if (entry.role === "assistant") {
      lines.push(`## Assistant ${turn}`);
      lines.push("");

      if (entry.text) {
        lines.push(entry.text);
        lines.push("");
      }

      if (entry.tools.length > 0) {
        lines.push("### Tools used");
        lines.push("");
        lines.push(...entry.tools);
        lines.push("");
      }
    }
  }

  return `${lines.join("\n").trim()}\n`;
}

function buildSummary(sessionSummaries) {
  const userPrompts = sessionSummaries.flatMap((session) => session.userPrompts);
  const featurePrompts = userPrompts.filter(
    (prompt) =>
      prompt.length > 20 &&
      !prompt.startsWith("@/Users/") &&
      !prompt.includes("Briefly inform the user"),
  );

  const lines = [
    "# Chat Summary",
    "",
    "Auto-generated brief overview of exported Cursor agent sessions.",
    "",
    `**Exported at:** ${new Date().toISOString()}`,
    `**Sessions:** ${sessionSummaries.length}`,
    "",
    "---",
    "",
    "## Overview",
    "",
    "This project was built iteratively through Cursor agent sessions covering scaffolding, backend API development, MongoDB integration, frontend features, validation, state machine enforcement, testing, and prompt history export.",
    "",
    "## User requests captured",
    "",
    ...featurePrompts.slice(0, 30).map((prompt, index) => {
      const brief = prompt.split("\n")[0].slice(0, 160);
      return `${index + 1}. ${brief}${prompt.length > 160 ? "..." : ""}`;
    }),
    "",
    "## Sessions",
    "",
    ...sessionSummaries.map(
      (session) =>
        `- [\`${session.id}\`](./${session.id}/main-session.md) — ${session.userPrompts.length} user prompt(s)`,
    ),
    "",
    "## Full transcript",
    "",
    "See [main-session.md](./" +
      `${sessionSummaries[0]?.id ?? "session"}/main-session.md) for the complete conversation.`,
    "",
    "Refresh with:",
    "",
    "```bash",
    "npm run export:prompt-history",
    "```",
    "",
  ];

  return `${lines.join("\n")}\n`;
}

function collectUserPrompts(entries) {
  return entries
    .filter((entry) => entry.role === "user")
    .map((entry) => extractUserQuery(entry.text))
    .filter(Boolean);
}

function exportSession(sessionDir, sessionId) {
  const sessionOutputDir = path.join(outputDir, sessionId);
  mkdirSync(sessionOutputDir, { recursive: true });

  const mainFile = path.join(sessionDir, `${sessionId}.jsonl`);

  if (existsSync(mainFile)) {
    const markdown = toMarkdown(
      "Main Session",
      mainFile,
      parseTranscript(mainFile),
    );
    writeFileSync(path.join(sessionOutputDir, "main-session.md"), markdown, "utf8");
    cpSync(mainFile, path.join(sessionOutputDir, "main-session.jsonl"));
  }

  const subagentsDir = path.join(sessionDir, "subagents");

  if (existsSync(subagentsDir)) {
    const subagentOutputDir = path.join(sessionOutputDir, "subagents");
    mkdirSync(subagentOutputDir, { recursive: true });

    for (const fileName of readdirSync(subagentsDir)) {
      if (!fileName.endsWith(".jsonl")) {
        continue;
      }

      const sourcePath = path.join(subagentsDir, fileName);
      const baseName = fileName.replace(/\.jsonl$/, "");
      const markdown = toMarkdown(
        `Subagent ${baseName}`,
        sourcePath,
        parseTranscript(sourcePath),
      );

      writeFileSync(
        path.join(subagentOutputDir, `${baseName}.md`),
        markdown,
        "utf8",
      );
      cpSync(sourcePath, path.join(subagentOutputDir, fileName));
    }
  }
}

function main() {
  if (!existsSync(cursorProjectDir)) {
    console.error(`Cursor transcripts not found at: ${cursorProjectDir}`);
    process.exit(1);
  }

  mkdirSync(outputDir, { recursive: true });

  const sessions = readdirSync(cursorProjectDir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name);

  if (sessions.length === 0) {
    console.error("No Cursor agent transcript sessions found.");
    process.exit(1);
  }

  const index = {
    exportedAt: new Date().toISOString(),
    source: cursorProjectDir,
    sessions: [],
  };

  const sessionSummaries = [];

  for (const sessionId of sessions) {
    const mainFile = path.join(cursorProjectDir, sessionId, `${sessionId}.jsonl`);
    const userPrompts = existsSync(mainFile)
      ? collectUserPrompts(parseTranscript(mainFile))
      : [];

    sessionSummaries.push({ id: sessionId, userPrompts });
    exportSession(path.join(cursorProjectDir, sessionId), sessionId);
    index.sessions.push({
      id: sessionId,
      markdown: `.cursor-prompt-history/${sessionId}/main-session.md`,
      raw: `.cursor-prompt-history/${sessionId}/main-session.jsonl`,
      summary: `.cursor-prompt-history/${sessionId}/session-summary.md`,
    });

    writeFileSync(
      path.join(outputDir, sessionId, "session-summary.md"),
      [
        `# Session Summary`,
        "",
        `**Session ID:** \`${sessionId}\``,
        `**User prompts:** ${userPrompts.length}`,
        "",
        "## Requests",
        "",
        ...userPrompts.map((prompt, index) => {
          const firstLine = prompt.split("\n")[0].trim();
          return `${index + 1}. ${firstLine}`;
        }),
        "",
        "[Full transcript](./main-session.md)",
        "",
      ].join("\n"),
      "utf8",
    );
  }

  // Keep hand-written SUMMARY.md if it exists; only write auto summary as fallback
  const summaryPath = path.join(outputDir, "SUMMARY.md");
  if (!existsSync(summaryPath)) {
    writeFileSync(summaryPath, buildSummary(sessionSummaries), "utf8");
  }

  writeFileSync(
    path.join(outputDir, "README.md"),
    [
      "# Cursor Prompt History",
      "",
      "This folder contains exported Cursor agent transcripts for the Ticket Management System workspace.",
      "",
      "- [SUMMARY.md](./SUMMARY.md) — Brief chat overview",
      "",
      "To refresh:",
      "",
      "```bash",
      "npm run export:prompt-history",
      "```",
      "",
      "## Sessions",
      "",
      ...index.sessions.map(
        (session) =>
          `- [\`${session.id}\`](./${session.id}/main-session.md)`,
      ),
      "",
    ].join("\n"),
    "utf8",
  );

  writeFileSync(
    path.join(outputDir, "index.json"),
    `${JSON.stringify(index, null, 2)}\n`,
    "utf8",
  );

  console.log(`Exported ${sessions.length} session(s) to ${outputDir}`);
}

main();
