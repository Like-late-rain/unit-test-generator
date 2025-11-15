import { createTool } from '@mastra/core/tools'
import { z } from 'zod'
import { buildUnitTest, Language } from '../../shared/test-template'

const supportedLanguages = ['js', 'ts', 'py'] as const

export const unitTestTool = createTool({
  id: 'generate-unit-test',
  description: '根据方法代码生成基础的单元测试结构',
  inputSchema: z.object({
    language: z.enum(supportedLanguages),
    snippet: z.string().describe('要测试的函数或方法片段'),
  }),
  outputSchema: z.object({
    template: z.string(),
  }),
  execute: async ({ context }) => {
    const input = context.context as { language: Language; snippet: string }
    const template = buildUnitTest(input.language, input.snippet)
    return { template }
  },
})
