// Python живёт в отдельном worker: зависший код убиваем через terminate
let runtime = null

self.addEventListener('message', async (event) => {
  const data = event.data

  if (data.type === 'init') {
    try {
      const { loadPyodide } = await import(/* @vite-ignore */ `${data.cdn}pyodide.mjs`)
      runtime = await loadPyodide({ indexURL: data.cdn })
      self.postMessage({ type: 'ready' })
    } catch (error) {
      self.postMessage({ type: 'ready-error', message: String(error?.message ?? error) })
    }
    return
  }

  if (data.type === 'run') {
    const chunks = []
    runtime.setStdout({ batched: (text) => chunks.push(text) })
    runtime.setStderr({ batched: (text) => chunks.push(text) })

    let error = null
    try {
      // exec в пустом словаре: переменные одного запуска не видны следующему
      await runtime.runPythonAsync(`exec(${JSON.stringify(data.code)}, {})`)
    } catch (caught) {
      error = caught.message
    }

    self.postMessage({ type: 'result', id: data.id, output: chunks.join('\n'), error })
  }
})
