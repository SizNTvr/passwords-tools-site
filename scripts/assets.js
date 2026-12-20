function resetInputs(inputs, resetValue) {
    for (const item of inputs) {
        if (item instanceof HTMLElement) {
            item.value = resetValue
        } else if (item.element) {
            item.element.value = item.value !== undefined ? item.value : resetValue
        }
    }
}

export function textError(err, { output, inputs = [], resetValue = '1'} = {}) {
    resetInputs(inputs, resetValue)

    if (!output) return

    output.textContent = err
    output.classList.toggle('error', Boolean(err))
    output.classList.remove('appear')
    void output.offsetWidth
    output.classList.add('appear')
}

export function clearFields({ output, inputs = [], resetValue = '' } = {}) {
    resetInputs(inputs, resetValue)

    if (!output) return

    output.textContent = ''
    output.classList.remove('error', 'appear')
}

export function randomizer(max) {
    if (!Number.isInteger(max) || max <= 0) {
        console.error(`Max = ${max}`)
    }

    const rejectionLimit = Math.floor(0x100000000 / max) * max
    const random = new Uint32Array(1)
    let randomValue

    do {
        window.crypto.getRandomValues(random)
        randomValue = random[0]
    } while (randomValue >= rejectionLimit)

    return randomValue % max
}

export function pickItem(items) {
    return items[randomizer(items.length)];
}

export function inputWithEnter(input, button) {
    input.addEventListener('keydown', (event) => {
        if (event.key === 'Enter') {
            event.preventDefault()
            button.click()
        }
    })
}

export function download(passwords, name) {
    const blob = new Blob([passwords], { type: 'text/plain;charset=utf-8' })
    const url = URL.createObjectURL(blob)

    const a = document.createElement('a')
    a.href = url
    a.download = name     
    document.body.appendChild(a)
    a.click()
    a.remove()

    setTimeout(() => URL.revokeObjectURL(url), 500)
}

export function preview(output, passwords) {
    const PREVIEW_LIMIT = 10
    const previewList = passwords.slice(0, PREVIEW_LIMIT)
    const remaining = passwords.length - PREVIEW_LIMIT
    let text = previewList.join('\n')
    if (remaining > 0) {
        text += `\n …и еще ${remaining} паролей сгенерировано. Если хотите увидеть полностью, скачайте файл.`
    }
    output.classList.remove('error')
    output.textContent = text
    output.classList.remove('appear')
    void output.offsetWidth
    output.classList.add('appear')
}

export function validate(value, min, max) {
    if (!Number.isInteger(value) || value < min || value > max) {
        return false
    }
    return true
}

export function appear(outputs = []) {
    if (outputs instanceof HTMLElement) {
        outputs = [outputs]
    } else if (outputs && !Array.isArray(outputs) && Array.isArray(outputs.outputs)) {
        outputs = outputs.outputs
    }

    for (const output of outputs) {
        output.classList.remove('appear')
        void output.offsetWidth      // принудительный reflow
        output.classList.add('appear')
    }
}