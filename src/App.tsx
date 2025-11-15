import { useMemo, useState } from 'react'
import './App.css'
import { buildUnitTest, detectMethodName, Language } from '../shared/test-template'

const languageOptions: { value: Language; label: string; description: string }[] = [
  {
    value: 'js',
    label: 'JavaScript',
    description: 'Jest / Mocha 样式 describe + it',
  },
  {
    value: 'ts',
    label: 'TypeScript',
    description: '同 JS 结构但保留 import + 类型提示',
  },
  {
    value: 'py',
    label: 'Python',
    description: '使用 unittest.TestCase 模板',
  },
]

const backendUrl = import.meta.env.VITE_UNIT_TEST_API?.replace(/\/+$/, '')

function App() {
  const [language, setLanguage] = useState<Language>('js')
  const [methodCode, setMethodCode] = useState('')
  const [template, setTemplate] = useState(() => buildUnitTest('js', ''))
  const [statusMessage, setStatusMessage] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [copied, setCopied] = useState(false)

  const helperText = useMemo(() => {
    const option = languageOptions.find((item) => item.value === language)
    return option?.description ?? ''
  }, [language])

  const methodName = useMemo(() => detectMethodName(methodCode), [methodCode])
  const isBackendEnabled = Boolean(backendUrl)

  const updatePreview = (nextLanguage: Language, nextCode: string) => {
    setTemplate(buildUnitTest(nextLanguage, nextCode))
  }

  const handleLanguageChange = (nextLanguage: Language) => {
    setLanguage(nextLanguage)
    updatePreview(nextLanguage, methodCode)
  }

  const handleCodeChange = (value: string) => {
    setMethodCode(value)
    updatePreview(language, value)
  }

  const handleGenerate = async () => {
    if (!methodCode.trim()) {
      setStatusMessage('请先粘贴方法或函数定义再生成模板')
      return
    }
    setStatusMessage(null)
    setIsLoading(true)

    const fallback = buildUnitTest(language, methodCode)

    if (isBackendEnabled && backendUrl) {
      try {
        const response = await fetch(`${backendUrl}/generate`, {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({
            language,
            snippet: methodCode,
          }),
        })

        if (!response.ok) {
          throw new Error(`Status ${response.status}`)
        }

        const data = (await response.json()) as { template?: string }
        const nextTemplate = data.template?.trim() ? data.template : fallback
        setTemplate(nextTemplate)
        setStatusMessage('已从 Mastra 代理获取模板')
      } catch (error) {
        console.error('[App] Mastra agent error', error)
        setTemplate(fallback)
        setStatusMessage('Mastra 代理临时不可用，已回退到本地生成')
      } finally {
        setIsLoading(false)
      }
      return
    }

    setTemplate(fallback)
    setStatusMessage('本地生成模板，部署 Mastra 代理可启用远程服务')
    setIsLoading(false)
  }

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(template)
      setCopied(true)
      setTimeout(() => setCopied(false), 1600)
    } catch {
      setStatusMessage('复制失败，请手动复制')
    }
  }

  return (
    <div className="app-shell">
      <header className="hero">
        <p className="eyebrow">Unit Test Companion</p>
        <h1>从方法/函数生成单元测试草稿</h1>
        <p className="subtitle">
          选择测试语言（默认 JavaScript），粘贴你的方法，按下「生成」，由 Mastra 代理或本地逻辑自动输出初始测试模板。
        </p>
      </header>

      <section className="language-bar">
        {languageOptions.map((option) => (
          <button
            key={option.value}
            type="button"
            className={language === option.value ? 'language-pill active' : 'language-pill'}
            onClick={() => handleLanguageChange(option.value)}
          >
            <span>{option.label}</span>
            <small>{option.description}</small>
          </button>
        ))}
      </section>

      <div className="grid">
        <div className="panel">
          <div className="panel-header">
            <div>
              <h2>方法 / 函数</h2>
              <p>粘贴你关注的逻辑，Mastra 代理会读取语言 + 代码后生成测试草稿。</p>
            </div>
            <div>
              <p className="helper">识别到的方法名：{methodName || '未识别'}</p>
            </div>
          </div>
          <textarea
            className="code-input"
            placeholder="function getUser(id) { ... }"
            value={methodCode}
            onChange={(event) => handleCodeChange(event.target.value)}
          />
          <p className="helper">{helperText}</p>
        </div>

        <div className="panel">
          <div className="panel-header">
            <div>
              <h2>生成的单元测试</h2>
              {statusMessage && <p className="helper">{statusMessage}</p>}
              {isBackendEnabled ? (
                <p className="helper">Mastra 代理地址：{backendUrl}</p>
              ) : (
                <p className="helper">Mastra 代理未配置，默认使用本地逻辑。</p>
              )}
            </div>
            <div className="actions">
              <button type="button" onClick={handleGenerate} className="action-button" disabled={isLoading}>
                {isLoading ? '生成中…' : '生成模板'}
              </button>
              <button type="button" onClick={handleCopy} className="copy-button">
                {copied ? '已复制' : '复制模板'}
              </button>
            </div>
          </div>
          <pre className="code-output">{template}</pre>
        </div>
      </div>
    </div>
  )
}

export default App
