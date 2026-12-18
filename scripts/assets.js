export function textError(err, { output, inputs = [], resetValue = '1'} = {}) {
    for (const item of inputs) {
        if (item instanceof HTMLElement) {
               item.value = resetValue;
        } else if (item.element) {
            item.element.value = item.value !== undefined ? item.value : resetValue;
        }
    }


    if (!output) return;

    output.textContent = err;
    output.classList.remove('appear');
    void output.offsetWidth;
    output.classList.add('appear');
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