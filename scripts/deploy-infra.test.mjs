import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import vm from "node:vm";
import test from "node:test";

const mainTf = readFileSync("infrastructure/bootstrap/main.tf", "utf8");
const deployWorkflow = readFileSync(".github/workflows/deploy.yml", "utf8");

// The text of one job in a workflow file: from its name to the next job.
function job(workflow, name) {
  const start = workflow.indexOf(`\n  ${name}:\n`);
  assert.notEqual(start, -1, `no job named ${name}`);
  const rest = workflow.slice(start + 1);
  const next = rest.slice(1).search(/\n  [\w-]+:\n/);
  return next === -1 ? rest : rest.slice(0, next + 1);
}

// The JavaScript of each CloudFront function, keyed by resource name.
function cloudFrontFunctions(source) {
  const found = {};
  const pattern =
    /resource "aws_cloudfront_function" "(\w+)" \{[\s\S]*?code\s*=\s*<<-EOF\n([\s\S]*?)\nEOF\n/g;
  for (const [, name, code] of source.matchAll(pattern)) {
    // Stand in for Terraform's ${...} values so the code can be parsed.
    found[name] = code.replace(/\$\{[^}]*\}/g, "placeholder");
  }
  return found;
}

test("each CloudFront function is valid JavaScript", () => {
  const functions = cloudFrontFunctions(mainTf);
  assert.deepEqual(Object.keys(functions).sort(), [
    "index_rewrite",
    "preview_router",
  ]);
  for (const [name, code] of Object.entries(functions)) {
    assert.doesNotThrow(
      () => new vm.Script(code),
      `aws_cloudfront_function.${name} has a JavaScript syntax error`,
    );
    assert.match(code, /function handler\(event\)/);
  }
});

test("a removed case page redirects to the page that replaced it", () => {
  const context = vm.createContext({});
  vm.runInContext(cloudFrontFunctions(mainTf).index_rewrite, context);
  const request = (uri) =>
    context.handler({
      request: { uri, headers: { host: { value: "placeholder" } } },
    });
  const moved = Object.entries(context.MOVED_PAGES);
  assert.ok(moved.length > 0);
  for (const [from, to] of moved) {
    assert.ok(!existsSync(`${from.slice(1, -1)}.md`), `${from} still exists`);
    assert.ok(existsSync(`${to.slice(1, -1)}.md`), `${to} does not exist`);
    for (const uri of [from, from.slice(0, -1)]) {
      const response = request(uri);
      assert.equal(response.statusCode, 301);
      assert.equal(response.headers.location.value, `https://placeholder${to}`);
    }
  }
  assert.equal(request("/cases/").uri, "/cases/index.html");
});

test("the production deploy applies infrastructure first", () => {
  const infra = job(deployWorkflow, "infra");
  assert.match(infra, /run: npm run infra:apply -- -auto-approve\n/);
  assert.match(infra, /environment: production\n/);
  assert.match(infra, /role-to-assume: \$\{\{ vars\.AWS_INFRA_ROLE_ARN \}\}/);

  const deploy = job(deployWorkflow, "deploy");
  assert.match(deploy, /needs: infra\n/);
  assert.match(deploy, /role-to-assume: \$\{\{ vars\.AWS_ROLE_ARN \}\}/);
});

test("a running infrastructure apply is never cancelled", () => {
  // Workflow-level concurrency would cancel the apply along with the deploy.
  assert.doesNotMatch(deployWorkflow, /^concurrency:/m);
  assert.match(
    job(deployWorkflow, "infra"),
    /concurrency:\n\s+group: infra-production\n\s+cancel-in-progress: false\n/,
  );
});

test("no AWS role trusts every branch and workflow of the repository", () => {
  const subjects = [
    ...mainTf.matchAll(
      /variable = "token\.actions\.githubusercontent\.com:sub"\n\s+values\s+= (.+)\n/g,
    ),
  ].map((match) => match[1]);
  // The publish roles each trust their own environment; the infra role
  // trusts production.
  assert.deepEqual(subjects, [
    "[local.github_environment_subjects[each.key]]",
    '[local.github_environment_subjects["production"]]',
  ]);
  assert.match(
    mainTf,
    /"repo:\$\{var\.github_org\}\/\$\{var\.github_repo\}:environment:\$\{name\}"/,
  );
  assert.doesNotMatch(mainTf, /github_repo\}:\*"/);
});

test("the production environment accepts only the main branch", () => {
  assert.match(
    mainTf,
    /resource "github_repository_environment_deployment_policy" "production_main" \{[^}]*branch_pattern = "main"/,
  );
});

test("a pull request preview cannot publish to the live site", () => {
  // The preview environment gets its own role...
  assert.match(
    mainTf,
    /preview = merge\(\s*\{\s*AWS_ROLE_ARN\s+= aws_iam_role\.github_actions_preview\.arn/,
  );
  // ...which holds only the preview bucket and distribution.
  assert.match(
    mainTf,
    /preview = \{\s*bucket_arn\s+= aws_s3_bucket\.preview\.arn\s*distribution_arn\s+= aws_cloudfront_distribution\.preview\.arn\s*\}/,
  );
  assert.match(
    mainTf,
    /resource "aws_iam_role_policy" "github_actions_preview_permissions" \{(?:(?!\n\}\n)[\s\S])*publish_permissions\["preview"\]/,
  );
  assert.match(
    mainTf,
    /resource "aws_iam_role" "github_actions_preview" \{(?:(?!\n\}\n)[\s\S])*publish_assume_role\["preview"\]/,
  );
});
