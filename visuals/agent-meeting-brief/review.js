const fields = [...document.querySelectorAll('textarea')]
for (const field of fields) {
  const printed = document.createElement('div')
  printed.className = 'printed'
  field.after(printed)
  const sync = () => { printed.textContent = field.value }
  field.addEventListener('input', sync)
  window.addEventListener('beforeprint', sync)
  sync()
}

document.querySelector('#print').addEventListener('click', () => window.print())
document.querySelector('#save').addEventListener('click', () => {
  const sections = fields.map(field => {
    const heading = field.parentElement.querySelector('h2 span')?.textContent
    const question = field.labels[0].textContent
    return '## ' + (heading ? heading + '\n\n' : '') + question + '\n\n' + field.value.trim()
  })
  const content = '# ' + document.title + '\n\n' + sections.join('\n\n') + '\n'
  const a = document.createElement('a')
  a.href = URL.createObjectURL(new Blob([content], { type: 'text/markdown;charset=utf-8' }))
  a.download = 'agent-review-' + document.documentElement.lang + '.md'
  document.body.append(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(a.href), 30000)
})
