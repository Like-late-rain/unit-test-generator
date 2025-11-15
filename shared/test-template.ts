type Language = 'js' | 'ts' | 'py'

export function detectMethodName(code: string): string {
  const patterns = [
    /function\s+([A-Za-z_$][\w$]*)/,
    /const\s+([A-Za-z_$][\w$]*)\s*=\s*(?:async\s*)?(?:\(|[A-Za-z_$])/,
    /([A-Za-z_$][\w$]*)\s*=\s*(?:async\s*)?function/,
    /async\s+function\s+([A-Za-z_$][\w$]*)/,
    /def\s+([A-Za-z_]\w*)/,
  ]

  for (const pattern of patterns) {
    const match = code.match(pattern)
    if (match?.[1]) {
      return match[1]
    }
  }

  return 'subjectUnderTest'
}

export function generateTemplate(language: Language, methodName: string): string {
  const capitalized = methodName.charAt(0).toUpperCase() + methodName.slice(1)
  if (language === 'py') {
    return `import unittest\n\nclass Test${capitalized}(unittest.TestCase):\n    def test_${methodName}(self):\n        # Arrange\n        # Act\n        result = ${methodName}()\n        # Assert\n        self.assertIsNotNone(result)\n`
  }

  const statement = language === 'ts' ? `import { ${methodName} } from './module'\n\n` : ''
  return `${statement}describe('${methodName}', () => {\n  it('should do the expected thing', () => {\n    // Arrange\n    // Act\n    const result = ${methodName}()\n    // Assert\n    expect(result).toBeDefined()\n  })\n})\n`
}

export function buildUnitTest(language: Language, snippet: string): string {
  const methodName = detectMethodName(snippet)
  return generateTemplate(language, methodName)
}

export type { Language }
