// Contexte commun aux hooks : racine du projet cible et adoption du plugin.
import { spawnSync } from "node:child_process";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join, resolve } from "node:path";

export const readInput = () => JSON.parse(readFileSync(0, "utf8") || "{}");

export const projectRoot = (input) => process.env.CLAUDE_PROJECT_DIR || input.cwd || process.cwd();

// Un projet adopte le plugin quand son CLAUDE.md ou son AGENTS.md le nomme.
export const adoptsPlugin = (root) =>
  ["CLAUDE.md", "AGENTS.md"].some((name) => {
    const path = join(root, name);
    return existsSync(path) && readFileSync(path, "utf8").includes("workflow-it-plugin");
  });

export const readPackage = (root) => {
  const path = join(root, "package.json");
  return existsSync(path) ? JSON.parse(readFileSync(path, "utf8")) : null;
};

export const hasFile = (root, matches) => existsSync(root) && readdirSync(root).some(matches);

// Source unique des scripts attendus du projet (préflight et livraison).
export const requiredScripts = ["lint", "format:check", "test", "build", "check:architecture"];

// `check` du projet de référence inclut déjà lint et le contrôle d'architecture.
export const deliverySteps = (scripts) => [
  "check",
  ...(scripts.check ? [] : ["lint", "check:architecture"]),
  "format:check",
  "test",
  "build",
];

const DELIVERY_BRANCH = /^claude\/scrum-/;

// Pushes de livraison d'une commande Bash : branches `claude/scrum-*` poussées.
// `git push` en début de commande simple, options globales (-C, -c, --x) admises, hors --dry-run.
// Une branche nommée sans refspec se prend telle quelle (`refs/heads/` admis) ; un push implicite
// (`git push`, `HEAD`) prend la branche courante du dossier de la commande (`cd`, `-C`, sinon `cwd`).
// Une suppression (`--delete`, `-d`, `:branche`) n'est pas une livraison. Pipes et redirections ignorés.
// Retourne `{ branch }` à vérifier, ou `{ error }` pour un push à refuser.
const GIT_PUSH = /^git((?:\s+(?:-[Cc]\s+(?:"[^"]*"|'[^']*'|\S+)|--[\w-]+(?:=\S+)?))*)\s+push(?:\s+(.*))?$/;

// Commande qui change la branche : le hook passe avant elle, il vérifierait l'état d'avant.
const GIT_REWRITE = /^git(?:\s+(?:-[Cc]\s+(?:"[^"]*"|'[^']*'|\S+)|--[\w-]+(?:=\S+)?))*\s+(?:commit|merge|rebase|reset|cherry-pick|pull)\b/;
const REWRITE_ERROR =
  "Le hook vérifie l'état d'avant la commande : lancer le commit, l'amend, le rebase ou le reset d'abord, puis `git push` seul, dans une seconde commande.";

const REDIRECTION = /(?:&>>?|(?:(?<=\s)\d+)?(?:>>?|<))\s*(?:&\d|[^\s|;&]+)/g;

// Commandes simples d'une commande Bash, chacune avec son dossier (`cd` suivis, redirections ôtées).
export const commandParts = (command, cwd) => {
  let dir = cwd;
  return command
    .replace(REDIRECTION, "")
    .split(/&&|\|\|?|;|\n/)
    .map((part) => part.trim())
    .flatMap((part) => {
      const cd = part.match(/^cd\s+(.+)$/);
      if (cd) {
        dir = resolve(dir, unquote(cd[1]));
        return [];
      }
      return part ? [{ part, dir }] : [];
    });
};

// Dossier visé par les options globales de Git (`-C dossier`), sinon `dir`.
export const gitDirOf = (globalOptions, dir) => {
  const gitDir = globalOptions.match(/-C\s+("[^"]*"|'[^']*'|\S+)/);
  return gitDir ? resolve(dir, unquote(gitDir[1])) : dir;
};

export const deliveryPushes = (command, cwd) => {
  let rewritten = false;
  return commandParts(command, cwd).flatMap(({ part, dir }) => {
    rewritten = rewritten || GIT_REWRITE.test(part);
    const push = part.match(GIT_PUSH);
    if (!push || /\s--dry-run\b/.test(part)) return [];
    const pushed = pushedBranches(gitDirOf(push[1], dir), push[2] ?? "");
    return rewritten && pushed.length > 0 ? [{ error: REWRITE_ERROR }] : pushed;
  });
};

const pushedBranches = (dir, args) => {
  const words = args.split(/\s+/).filter(Boolean);
  if (words.some((word) => /^(--delete|-d)$/.test(word))) return [];
  const refs = words.filter((word) => !word.startsWith("-")).slice(1).map(unquote);
  const implicit = refs.length === 0 || refs.includes("HEAD");
  const current = implicit ? currentBranch(dir) : "";
  const named = refs
    .map((ref) => ref.replace(/^\+/, "").split(":").map(shortName))
    .filter(([source]) => source !== "")
    .filter(([source, target = source]) => DELIVERY_BRANCH.test(source) || DELIVERY_BRANCH.test(target))
    .map(([source, target = source]) =>
      source === target ? { branch: source } : { error: `Pousser \`${target}\` par son nom (\`git push origin ${target}\`), sans refspec.` },
    );
  return DELIVERY_BRANCH.test(current) ? [...named, { branch: current }] : named;
};

const shortName = (ref) => ref.replace(/^(refs\/)?heads\//, "");

export const currentBranch = (dir) => git(dir, ["branch", "--show-current"]).trim();

// Dossier où la branche est extraite (dépôt principal ou worktree), sinon "".
export const checkoutOf = (root, branch) =>
  git(root, ["worktree", "list", "--porcelain"])
    .split("\n\n")
    .map((block) => ({ path: block.match(/^worktree (.+)$/m)?.[1], ref: block.match(/^branch (.+)$/m)?.[1] }))
    .find(({ ref }) => ref === `refs/heads/${branch}`)?.path ?? "";

export const isClean = (dir) => git(dir, ["status", "--porcelain"]).trim() === "";

export const git = (dir, args) => spawnSync("git", ["-C", dir, ...args], { encoding: "utf8" }).stdout ?? "";

export const unquote = (text) => text.trim().replace(/^(["'])(.*)\1$/, "$2");
