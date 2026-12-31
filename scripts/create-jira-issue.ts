import { resolve } from "node:path";
import { config } from "dotenv";

config({ path: resolve(process.cwd(), ".env.local") });

const summary =
  "Match live flight fares with award listings and calculate Chase-equivalent value";
const issueDescription = {
  type: "doc",
  version: 1,
  content: [
    {
      type: "paragraph",
      content: [
        {
          type: "text",
          text: "Match Amadeus cash fares with Seats.aero award listings only when they represent the same itinerary. Use configured, effective-dated Chase transfer ratios and verified transfer bonuses to calculate Chase-equivalent points and redemption value. PointPilot remains a directory with outbound booking links; it must not book flights or transfer points.",
        },
      ],
    },
    {
      type: "heading",
      attrs: { level: 2 },
      content: [{ type: "text", text: "Acceptance criteria" }],
    },
    {
      type: "bulletList",
      content: [
        "Match only when route, travel date, cabin, and available flight details are sufficiently consistent; do not imply an exact match when data is incomplete.",
        "Show Chase-equivalent points only when the loyalty program has an applicable configured transfer ratio.",
        "Apply transfer bonuses only when verified and effective for the searched travel date.",
        "Calculate total award miles for the selected travelers, taxes and fees, and CPP only for comparable itineraries.",
        "Display provider source and freshness, and identify cached award listings as unverified until rechecked.",
        "Provide external booking links only; do not initiate transfers, purchases, or bookings.",
      ].map((text) => ({
        type: "listItem",
        content: [
          {
            type: "paragraph",
            content: [{ type: "text", text }],
          },
        ],
      })),
    },
  ],
};

function requiredEnvironmentValue(name: string): string {
  const value = process.env[name]?.trim();
  if (!value) {
    throw new Error(`Missing ${name}. Add it to pointpilot/.env.local.`);
  }
  return value;
}

function getJiraBaseUrl(): string {
  const value = requiredEnvironmentValue("JIRA_BASE_URL");
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    throw new Error("JIRA_BASE_URL must be a valid HTTPS Jira Cloud URL.");
  }
  if (
    url.protocol !== "https:" ||
    !url.hostname.endsWith(".atlassian.net") ||
    url.pathname !== "/" ||
    url.search ||
    url.hash
  ) {
    throw new Error(
      "JIRA_BASE_URL must be an HTTPS Atlassian Cloud site URL, such as https://pointpilot.atlassian.net.",
    );
  }
  return url.origin;
}

async function createIssue() {
  const baseUrl = getJiraBaseUrl();
  const email = requiredEnvironmentValue("JIRA_EMAIL");
  const apiToken = requiredEnvironmentValue("JIRA_API_TOKEN");
  const projectKey = process.env.JIRA_PROJECT_KEY?.trim() || "Travel";
  const issueType = process.env.JIRA_ISSUE_TYPE?.trim() || "Task";

  if (!/^[A-Za-z][A-Za-z0-9_]+$/.test(projectKey)) {
    throw new Error("JIRA_PROJECT_KEY contains unsupported characters.");
  }

  const authorization = Buffer.from(`${email}:${apiToken}`).toString("base64");
  let response: Response;
  try {
    response = await fetch(`${baseUrl}/rest/api/3/issue`, {
      method: "POST",
      headers: {
        Authorization: `Basic ${authorization}`,
        Accept: "application/json",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        fields: {
          project: { key: projectKey },
          summary,
          issuetype: { name: issueType },
          labels: ["pointpilot", "extension"],
          description: issueDescription,
        },
      }),
      signal: AbortSignal.timeout(20_000),
      cache: "no-store",
    });
  } catch (error) {
    if (error instanceof Error && error.name === "TimeoutError") {
      throw new Error("Jira issue creation timed out.");
    }
    throw new Error("Could not connect to the configured Jira site.");
  }

  const responseText = await response.text();
  let result: { key?: string; errors?: Record<string, string>; errorMessages?: string[] } = {};
  if (responseText) {
    try {
      result = JSON.parse(responseText) as typeof result;
    } catch {
      result = {};
    }
  }

  if (!response.ok) {
    if (response.status === 401) {
      throw new Error("Jira authentication failed. Check JIRA_EMAIL and JIRA_API_TOKEN.");
    }
    if (response.status === 403) {
      throw new Error("Jira denied issue creation. Check your Travel project permissions.");
    }
    if (response.status === 404) {
      throw new Error("Jira site or project was not found. Check JIRA_BASE_URL and JIRA_PROJECT_KEY.");
    }
    const details = [
      ...(result.errorMessages ?? []),
      ...Object.values(result.errors ?? {}),
    ].join(" ");
    throw new Error(
      `Jira issue creation failed (HTTP ${response.status})${details ? `: ${details}` : "."}`,
    );
  }

  if (!result.key) {
    throw new Error("Jira responded without an issue key.");
  }

  console.log(`Created ${result.key}: ${baseUrl}/browse/${result.key}`);
}

createIssue().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : "Jira issue creation failed.");
  process.exitCode = 1;
});
