// Garde d'historique linéaire : jamais de commit de merge, sur aucune branche.
// Refuse avant exécution un `git merge` ou `git pull` qui peut créer un commit de merge,
// un `gh pr merge` autre qu'en rebase, et un `git push` dont les commits nouveaux
// (absents de toute branche distante) contiennent un commit de merge.
// Retourne le message de refus, ou "" si la commande est linéaire.
import { commandParts, currentBranch, git, gitDirOf, unquote } from "./project.mjs";

const GIT_OPTIONS = String.raw`((?:\s+(?:-[Cc]\s+(?:"[^"]*"|'[^']*'|\S+)|--[\w-]+(?:=\S+)?))*)`;
const GIT_COMMAND = new RegExp(String.raw`^git${GIT_OPTIONS}\s+(merge|pull|push)(?:\s+(.*))?$`);
const GH_PR_MERGE = /^gh\s+pr\s+merge\b(.*)$/;

const LINEAR_MERGE = /(?:^|\s)--(?:ff-only|squash|abort|continue|quit)\b/;
const LINEAR_PULL = /(?:^|\s)(?:--rebase(?:=(?:true|interactive|i))?|-r|--ff-only)(?=\s|$)/;
const NON_LINEAR_PULL = /(?:^|\s)(?:--no-rebase|--rebase=(?:false|merges)|--no-ff|--ff)(?=\s|$)/;

const RULE = "Historique linéaire (cu-workflow) : jamais de commit de merge.";

export const linearViolation = (command, cwd) => {
  for (const { part, dir } of commandParts(command, cwd)) {
    const error = gitViolation(part, dir) || ghViolation(part);
    if (error) return `${RULE} ${error}`;
  }
  return "";
};

const gitViolation = (part, dir) => {
  const match = part.match(GIT_COMMAND);
  if (!match) return "";
  const [, options, verb, rest = ""] = match;
  const gitDir = gitDirOf(options, dir);
  if (verb === "merge") return LINEAR_MERGE.test(rest) ? "" : "`git merge` seulement en `--ff-only` (ou `--squash` pour ramener une branche de travail) : rebaser d'abord.";
  if (verb === "pull") return linearPull(rest, gitDir) ? "" : "`git pull` seulement en `--rebase` ou `--ff-only`.";
  return mergesPushed(rest, gitDir);
};

const linearPull = (args, dir) => {
  if (NON_LINEAR_PULL.test(args)) return false;
  if (LINEAR_PULL.test(args)) return true;
  const rebase = git(dir, ["config", "--get", "pull.rebase"]).trim();
  const ff = git(dir, ["config", "--get", "pull.ff"]).trim();
  return ["true", "interactive", "i"].includes(rebase) || ff === "only";
};

const ghViolation = (part) => {
  const match = part.match(GH_PR_MERGE);
  if (!match) return "";
  const args = ` ${match[1]} `;
  if (/\s(?:--merge|-m|--squash|-s)\s/.test(args)) return "PR mergée seulement en rebase : `gh pr merge --rebase`.";
  return /\s(?:--rebase|-r)\s/.test(args) ? "" : "Préciser `gh pr merge --rebase`.";
};

// Commits de merge que le push enverrait : absents de toute branche distante connue.
const mergesPushed = (args, dir) => {
  const words = args.split(/\s+/).filter(Boolean);
  if (words.includes("--dry-run") || words.some((word) => /^(--delete|-d)$/.test(word))) return "";
  const all = words.some((word) => /^(--all|--mirror|--branches)$/.test(word));
  const refspecs = words.filter((word) => !word.startsWith("-")).slice(1).map(unquote);
  const sources = all
    ? git(dir, ["for-each-ref", "--format=%(refname)", "refs/heads"]).split("\n").filter(Boolean)
    : refspecs.length === 0
      ? [currentBranch(dir) || "HEAD"]
      : refspecs.map((refspec) => refspec.replace(/^\+/, "").split(":")[0]).filter(Boolean);
  const merges = sources.flatMap((source) =>
    git(dir, ["rev-list", "--merges", source, "--not", "--remotes"]).split("\n").filter(Boolean),
  );
  if (merges.length === 0) return "";
  return `Le push enverrait ${merges.length} commit(s) de merge (${merges.slice(0, 3).map((sha) => sha.slice(0, 8)).join(", ")}) : rebaser la branche pour les retirer, puis pousser.`;
};
