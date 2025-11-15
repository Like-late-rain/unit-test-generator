import { Agent } from '@mastra/core/agent'
import { unitTestTool } from '../tools/unit-test-tool'

export const unitTestAgent = new Agent({
  name: 'Unit Test Generator Agent',
  instructions: `
    你是一个生成单元测试框架的助手。用户会提供函数/方法片段以及所用语言（js/ts/py），你的任务是调用 unitTestTool
    以便统一输出标准的测试结构。不要添加不必要的解释或额外文本，只返回测试代码块即可。
  `,
  model: 'openai/gpt-4o-mini',
  tools: {
    unitTestTool,
  },
})
