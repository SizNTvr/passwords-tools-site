(() => {
    const outputElement = document.getElementById('breach_check_output')
    const checkButton = document.getElementById('check_breach_start')
    const passwordInput = document.getElementById('breach_check_input')
    const clearButton = document.getElementById('breach_check_clear')

    if (!outputElement || !checkButton || !passwordInput) {
        console.error('check_breach: не найдены элементы #breach_check_output / #check_breach_start / #breach_check_input')
        return
    }

    const workerUrl = 'https://siznt.nazaregora-d84.workers.dev'
    const defaultButtonText = checkButton.textContent

    function clearInputAndOutput() {
        passwordInput.value = ''
        outputElement.textContent = ''
    }

    clearButton.addEventListener('click', clearInputAndOutput)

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
        outputElement.textContent = isBreached
            ? `Ваш пароль найден в утечках ${count} ${pluralizeTimes(count)}. Смените пароль.`
            : 'Ваш пароль не найден в утечках'
        replayAppearAnimation(outputElement)
    }

    async function computeSha1Hex(text) {
        const encodedText = new TextEncoder().encode(text)
        const hashBuffer = await crypto.subtle.digest('SHA-1', encodedText)
        return Array.from(new Uint8Array(hashBuffer))
            .map(byte => byte.toString(16).padStart(2, '0'))
            .join('')
            .toUpperCase()
    }

    async function checkPasswordBreach(password) {
        const fullHash = await computeSha1Hex(password)
        const hashPrefix = fullHash.slice(0, 5)
        const hashSuffix = fullHash.slice(5)

        const response = await fetch(`${workerUrl}/range/${hashPrefix}`)
        if (!response.ok) {
            throw new Error(`HTTP ${response.status} ${response.statusText}`)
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

    passwordInput.addEventListener('keydown', (event) => {
        if (event.key === 'Enter') {
            event.preventDefault()
            checkButton.click()
        }
    })

    checkButton.addEventListener('click', async () => {
        if (checkButton.disabled) return

        const password = passwordInput.value
        if (!password || password.length === 0) {
            outputElement.textContent = ''
            return
        }

        checkButton.disabled = true
        checkButton.textContent = 'Проверяем...'

        try {
            await checkPasswordBreach(password)
            outputElement.classList.remove('appear')
            void outputElement.offsetWidth
            outputElement.classList.add('appear')
        } catch (error) {
            console.error('Ошибка проверки на утечки:', error)
            outputElement.textContent = 'Ошибка! Не удалось проверить пароль на утечки.'
            replayAppearAnimation(outputElement)
        } finally {
            checkButton.textContent = defaultButtonText
            checkButton.disabled = false
        }
    })
})()