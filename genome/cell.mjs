// cell.mjs — Kar-Conform's three answers for the birth check (seed.json, genome/).
//
// judge  Kar-Conform's own run (checkCandidates in kernel.mjs, the same kernel the live page and the skill script run):
//        a model output is verified only when its text parses as JSON and the validator finds no violation of the
//        schema; unverified when it does not parse, breaks a rule, or the schema uses a rule the validator does not
//        check (the kernel fails those rather than pass them). It checks shape, never truth.
// lane   a JSON Schema (an object, or true or false, as the kernel's own schema check allows) and the output's raw
//        text. A list in place of a schema is refused: the kernel would read it as a schema with no rules.
import { checkCandidates } from '../kernel.mjs';

const isSchema = (s) => typeof s === 'boolean' || (s !== null && typeof s === 'object' && !Array.isArray(s));

export async function inLane(input) {
  return isSchema(input?.schema) && typeof input?.json === 'string';
}

export async function judge(input) {
  if (!(await inLane(input))) return 'refused';
  const [r] = await checkCandidates(input.schema, [{ name: 'output', json: input.json }]);
  return r.valid ? 'verified' : 'unverified';
}

// health: Kar-Conform runs in a visitor's browser and in other people's agents and sends nothing back, so its use,
// who depends on it and when it last earned its keep cannot be seen from inside the repository: null, said honestly
export async function health() {
  return { used: null, dependedOn: null, lastEarned: null };
}
