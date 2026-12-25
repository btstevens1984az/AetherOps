import { allActions } from "../src/catalog.js";
import { runAction } from "../src/demo-engine.js";

const actions = allActions();
const missing = [];
const leaks = [];
const leak = /contoso|fabrikam|atlanta|charlotte|10\.20\.|10\.30\.|hq-dc|america\/new_york/i;

for (const action of actions) {
  const result = runAction(action.id, {
    computer: "DC01",
    service: "WinRM",
    process: "notepad.exe",
    port: 80,
    query: "error",
    command: "hostname",
    description: "Sample description",
  });
  const blob = JSON.stringify(result);
  if (!result || /No sample handler is registered/.test(blob)) missing.push(action.id);
  if (leak.test(blob)) leaks.push(action.id);
}

if (missing.length || leaks.length) {
  if (missing.length) console.error("Missing sample handlers:", missing.join(", "));
  if (leaks.length) console.error("Sample output contained disallowed identity or network strings:", leaks.join(", "));
  process.exit(1);
}

console.log(`Catalog check passed for ${actions.length} actions.`);
