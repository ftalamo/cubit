/**
 * Validates every level: well-formed grid, goals, toolbox, narration, and that the reference
 * solution solves it within the 3-star block budget. Run with `npm run validate`.
 */
import { allLevels } from "@/content/worlds";
import { validateLevel } from "@/core/validate";

let failures = 0;
for (const level of allLevels) {
  const problems = validateLevel(level);
  if (problems.length === 0) {
    console.log(`✓ ${level.id}`);
  } else {
    failures += 1;
    console.error(`✗ ${level.id}`);
    for (const problem of problems) console.error(`    - ${problem}`);
  }
}

console.log(`\n${allLevels.length - failures}/${allLevels.length} levels valid`);
process.exit(failures === 0 ? 0 : 1);
