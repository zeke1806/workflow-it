// UserPromptSubmit : rappelle de charger cu-workflow quand un skill Matt Pocock du workflow est
// lancé directement (`/implement-spec`, `/mattpocock-skills:to-spec`…), qui ne le charge pas lui-même.
// Jamais bloquant : toute erreur sort en silence, sans code 2 (il effacerait la demande).
import { adoptsPlugin, projectRoot, readInput } from "./project.mjs";

const COMMAND = /(?:^|\s)\/(?:mattpocock-skills:)?(grill-with-docs|grilling|to-spec|to-tickets|implement-spec)(?![\w-])/;

try {
  const input = readInput();
  const command = input.prompt?.match(COMMAND)?.[1];
  if (!command || !adoptsPlugin(projectRoot(input))) process.exit(0);

  console.log(
    JSON.stringify({
      hookSpecificOutput: {
        hookEventName: "UserPromptSubmit",
        additionalContext:
          `workflow-it-plugin : ce projet suit CU Workflow. Charger le skill \`cu-workflow\` avant de suivre \`${command}\`, ` +
          "s'il n'est pas déjà chargé (inutile pour un grill purement métier).",
      },
    }),
  );
} catch {
  // Entrée illisible ou projet inaccessible : ne rien ajouter.
}
