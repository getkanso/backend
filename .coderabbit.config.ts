import { defineConfig, type CodeRabbitConfigV3 } from "@coderabbitai/config";

const trustedUsers = ["Rohit3523"];
const trustedTeams = ["getkanso/team"];

export default defineConfig((ctx): CodeRabbitConfigV3 => {
  const pr = ctx.pr;
  const isDraft = pr?.isDraft ?? true;

  const authorGroups = pr?.authorGroups;

  const isTrustedTeamMember = authorGroups?.status === "resolved" && authorGroups.groups.some((group) => trustedTeams.includes(group.fullPath));

  const isTrustedUser = trustedUsers.some((user) => user.toLowerCase() === pr?.author?.toLowerCase());

  const isInternal = isTrustedUser || isTrustedTeamMember;

  return {
    version: 3,
    language: "en-US",
    inheritance: false,

    reviews: {
      behavior: {
        profile: "assertive",

        auto_approvals: {
          enabled: !isDraft,
          approve_on_skipped_review: false,
          allow_author_approval: false,
          max_merge_risk: "low",

          overrides: [
            {
              enabled: false,
              paths: [
                ".coderabbit.yaml",
                ".coderabbit.yml",
                ".coderabbit.config.ts",
                ".coderabbit/**",
                ".github/**",
                "CONTRIBUTING.md",
                "SECURITY.md",
                "LICENSE",
              ],
            },
          ],
        },

        status: {
          progress_updates: true,
          fail_on_error: true,
        },

        code_guidelines: {
          enabled: true,
          filePatterns: [
            {
              files: ".coderabbit/instructions/*.md",
              applyTo: "**/*",
            },
          ],
        },

        merge_risk_instructions: `
          Treat security vulnerabilities, data corruption,
          significant performance regressions, unbounded
          resource consumption, database migrations, and
          breaking API changes as high-risk.
        `,
      },

      auto_review: {
        enabled: !isDraft || isInternal,
        //temp change, make it isInternal once we get ratelimit increase in coderabbit
        incremental_review: false,
        pause_after_reviewed_commits: 0,
        //temp change, make it isInternal once we get ratelimit increase in coderabbit
        drafts: false,
      },

      output: {
        review_info: true,
        review_details: true,
        agent_fixes: true,

        summary: {
          placement: "walkthrough",
          instructions: `
            Prioritize performance, security, privacy,
            scalability, correctness, and reliability.
            Quantify performance findings where possible.
            Distinguish measured, calculated, and estimated results.
            Separate required fixes from optional improvements.
          `,
        },

        chat: {
          allow_non_org_members: true,
        },

        metadata: {
          labels: {
            mode: "suggest",
          },
          reviewers: {
            mode: "off",
          },
        },
      },

      tools: {
        eslint: {
          enabled: true,
          e18e: {
            enabled: true,
          },
        },

        "ast-grep": {
          enabled: true,
          essential_rules: true,
        },

        gitleaks: {
          enabled: true,
        },

        trufflehog: {
          enabled: true,
        },

        markdownlint: {
          enabled: false,
        },

        languagetool: {
          enabled: false,
        },

        "github-checks": {
          enabled: false,
        },
      },
    },
  };
});
