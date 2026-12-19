import { textError, 
        inputWithEnter, 
        clearFields } 
    from './assets.js'

const breachOutputMain = document.getElementById('breach_check_output')
const breachButtonStart = document.getElementById('check_breach_start')
const breachInputPassword = document.getElementById('breach_check_input')
const breachButtonClear = document.getElementById('breach_check_clear')

function showError(err) {
    textError(err, {
        output: breachOutputMain,
        inputs: [
            { element: breachInputPassword, value: '' },
        ]
    })
}

breachButtonClear.addEventListener('click', () => {
    clearFields({
        output: breachOutputMain,
        inputs: [{ element: breachInputPassword, value: '' }]
    })
})

const workerUrl = 'https://siznt.nazaregora-d84.workers.dev'
const defaultButtonText = breachButtonStart.textContent

breachButtonClear.addEventListener('click', () => showError(''))

function pluralizeTimes(count) {
    const absoluteCount = Math.abs(count) % 100
    const lastDigit = absoluteCount % 10
    if (absoluteCount > 10 && absoluteCount < 20) return 'раз'
    if (lastDigit > 1 && lastDigit < 5) return 'раза'
    return 'раз'
}

function replayAppearAnimation(element) {
    element.classList.remove('appear')
    void element.offsetWidth
    element.classList.add('appear')
}

function renderBreachResult(isBreached, count) {
    breachOutputMain.textContent = isBreached
        ? `Ваш пароль найден в утечках ${count} ${pluralizeTimes(count)}. Смените пароль.`
        : 'Ваш пароль не найден в утечках'
    replayAppearAnimation(breachOutputMain)
}

async function computeSha1Hex(text) {
    const encodedText = new TextEncoder().encode(text)
    const hashBuffer = await crypto.subtle.digest('SHA-1', encodedText)
    return Array.from(new Uint8Array(hashBuffer))
        .map(byte => byte.toString(16).padStart(2, '0'))
        .join('')
        .toUpperCase()
}

async function checkPasswordBreach(passwordValue) {
    const fullHash = await computeSha1Hex(passwordValue)
    const hashPrefix = fullHash.slice(0, 5)
    const hashSuffix = fullHash.slice(5)

    const response = await fetch(`${workerUrl}/range/${hashPrefix}`)
    if (!response.ok) {
        showError(`HTTP ${response.status} ${response.statusText}`)
    }

    const responseText = await response.text()
    const hashLines = responseText.split(/\r?\n/)

    for (const line of hashLines) {
        if (!line) continue
        const [returnedSuffix, countText] = line.split(':')
        if (returnedSuffix?.trim().toUpperCase() === hashSuffix) {
            const breachCount = parseInt(countText, 10)
            renderBreachResult(true, Number.isFinite(breachCount) ? breachCount : 0)
            return
        }
    }

    renderBreachResult(false, 0)
}

inputWithEnter(breachInputPassword, breachButtonStart)

breachButtonStart.addEventListener('click', async () => {
    if (breachButtonStart.disabled) return

    const passwordValue = breachInputPassword.value

    breachButtonStart.disabled = true
    breachButtonStart.textContent = 'Проверяем…'

    try {
        await checkPasswordBreach(passwordValue)
        replayAppearAnimation(breachOutputMain)
    } catch (error) {
        console.error('Ошибка проверки на утечки:', error)
        showError('Ошибка! Не удалось проверить пароль на утечки.')
        replayAppearAnimation(breachOutputMain)
    } finally {
        breachButtonStart.textContent = defaultButtonText
        breachButtonStart.disabled = false
    }
})