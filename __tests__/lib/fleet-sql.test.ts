import { describe, it, expect } from "vitest"

import { qSlowTraces } from "../../lib/fleet-sql"

// A question asked through a CoWork profile leaves two root spans in one trace
// (the profile's and the routed sub-agent's). The slow-trace list joins the
// question text per trace, so it must pin that CTE to one row per trace or every
// routed question renders twice.
describe("qSlowTraces", () => {
  it("pins the question-text CTE to one root span per trace", () => {
    const sql = qSlowTraces("24h", true)
    expect(sql).toMatch(
      /QUALIFY ROW_NUMBER\(\) OVER \(PARTITION BY TRACE\['trace_id'\]::STRING ORDER BY START_TIMESTAMP\) = 1/,
    )
  })

  it("still scopes turns to the bound agent", () => {
    expect(qSlowTraces("24h", true)).toContain("WHERE t.agent_fqn = ?")
  })
})
