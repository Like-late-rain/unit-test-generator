import { Mastra } from '@mastra/core/mastra'
import { unitTestAgent } from './agents/unit-test-agent'

export const mastra = new Mastra({
  agents: {
    unitTestAgent,
  },
  telemetry: {
    enabled: false,
  },
  observability: {
    default: { enabled: true },
  },
})
