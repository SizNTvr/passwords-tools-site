(() => {
    const passwordInput = document.getElementById('security_check_input')
    const checkButton = document.getElementById('security_check_start')
    const clearButton = document.getElementById('security_check_clear')
    const strengthFill = document.querySelector('#strenght_bar .strenght_bar_fill')
    const strengthCaption = document.getElementById('strenght_bar_caption')
    const entropyElement = document.getElementById('security_check_entropy')
    const slowHashCrackTimeOutput = document.getElementById('security_check_slow_hash')
    const fastHashCrackTimeOutput = document.getElementById('security_check_fast_hash')
    const attemptsOutput = document.getElementById('security_check_attemps')
    const suggestionsOutput = document.getElementById('suggestions_output')

    const MAX_PASSWORD_LENGTH = 100

    const SCORE_LABELS = [
        'Очень слабый пароль',
        'Слабый пароль',
        'Средняя стойкость',
        'Достаточно сильный пароль',
        'Очень сильный пароль'
    ]

    const SCORE_CLASSES = ['score0', 'score1', 'score2', 'score3', 'score4']

    const TIME_UNITS = [
        { maxSeconds: 60, secondsInUnit: 1, forms: ['секунда', 'секунды', 'секунд'] },
        { maxSeconds: 3600, secondsInUnit: 60, forms: ['минута', 'минуты', 'минут'] },
        { maxSeconds: 86400, secondsInUnit: 3600, forms: ['час', 'часа', 'часов'] },
        { maxSeconds: 2629800, secondsInUnit: 86400, forms: ['день', 'дня', 'дней'] },
        { maxSeconds: 31557600, secondsInUnit: 2629800, forms: ['месяц', 'месяца', 'месяцев'] },
        { maxSeconds: 315576000, secondsInUnit: 31557600, forms: ['год', 'года', 'лет'] },
        { maxSeconds: 3155760000, secondsInUnit: 315576000, forms: ['десятилетие', 'десятилетия', 'десятилетий'] },
        { maxSeconds: 31557600000, secondsInUnit: 3155760000, forms: ['век', 'века', 'веков'] },
        { maxSeconds: 3155760000000, secondsInUnit: 31557600000, forms: ['тысячелетие', 'тысячелетия', 'тысячелетий'] },
    ]

    const SUGGESTIONS = {
        'Use a few words, avoid common phrases':
            'Лучше взять несколько слов. Только не общие фразы, их проверяют первыми.',
        'No need for symbols, digits, or uppercase letters':
            'Заглавные буквы, цифры и знаки не обязательны. Иногда можно обойтись и без них.',
        'Add another word or two. Uncommon words are better.':
            'Добавьте ещё слово или два. Редкие слова надёжнее обычных.',
        'Capitalization doesn\'t help very much':
            'Заглавные буквы мало помогают. Лучше сделать пароль длиннее.',
        'All-uppercase is almost as easy to guess as all-lowercase':
            'Пароль из одних заглавных букв подобрать почти так же легко, как из маленьких.',
        'Reversed words aren\'t much harder to guess':
            'Слова задом наперёд подбирают почти так же быстро, как обычные.',
        'Predictable substitutions like \'@\' instead of \'a\' don\'t help very much':
            'Замены вроде @ вместо a или $ вместо s взломщики знают наизусть.',
        'Use a longer keyboard pattern with more turns':
            'Сделайте пароль длиннее и без простых дорожек по клавиатуре, вроде qwerty.',
        'Avoid repeated words and characters':
            'Не повторяйте одни и те же символы и слова.',
        'Avoid sequences':
            'Не берите подряд идущие символы с клавиатуры, вроде qwerty или 12345.',
        'Avoid recent years':
            'Не берите недавние годы.',
        'Avoid years that are associated with you':
            'Не берите годы и даты, которые связаны с вами. Например, год рождения.',
        'Avoid dates and years that are associated with you':
            'Не берите годы и даты, которые связаны с вами. Например, день рождения.',
    }

    const SUPERSCRIPT_DIGITS = {
        '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴',
        '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹'
    }

    passwordInput.addEventListener('keydown', (event) => {
        if (event.key === 'Enter') {
            event.preventDefault()
            checkButton.click()
        }
    })

    function getPluralForm(count, forms) {
        const absoluteCount = Math.abs(count) % 100
        const lastDigit = absoluteCount % 10

        if (absoluteCount > 10 && absoluteCount < 20) return forms[2]
        if (lastDigit > 1 && lastDigit < 5) return forms[1]
        if (lastDigit === 1) return forms[0]
        return forms[2]
    }

    function formatDuration(seconds) {
        if (!isFinite(seconds)) return 'Пароль невозможно взломать'
        if (seconds >= 31557600000000) return 'Пароль невозможно взломать'
        if (seconds < 1) return 'Мгновенно'

        for (const timeUnit of TIME_UNITS) {
            if (seconds < timeUnit.maxSeconds) {
                const value = Math.round(seconds / timeUnit.secondsInUnit)
                if (value === 0) return 'Мгновенно'
                return `${value} ${getPluralForm(value, timeUnit.forms)}`
            }
        }

        return 'Пароль невозможно взломать'
    }

    function getAttemptsPluralForm(count) {
        const absoluteCount = Math.abs(count) % 100
        const lastDigit = absoluteCount % 10

        if (absoluteCount > 10 && absoluteCount < 20) return 'попыток'
        if (lastDigit > 1 && lastDigit < 5) return 'попытки'
        if (lastDigit === 1) return 'попытка'
        return 'попыток'
    }

    function formatAttemptsCount(attempts) {
        if (!isFinite(attempts)) return 'Пароль невозможно взломать'
        if (attempts > 10e24) return 'Пароль невозможно взломать'
        return formatLargeAttemptsNumber(attempts)
    }

    function formatLargeAttemptsNumber(attempts) {
        if (!isFinite(attempts) || attempts <= 0) {
            return `0 ${getAttemptsPluralForm(0)}`
        }

        if (attempts < 1000) {
            const roundedAttempts = Math.round(attempts)
            return `${roundedAttempts} ${getAttemptsPluralForm(roundedAttempts)}`
        }

        let exponent = Math.floor(Math.log10(attempts))
        let mantissa = attempts / 10 ** exponent
        let roundedMantissa = Math.round(mantissa * 100) / 100

        if (roundedMantissa >= 10) {
            roundedMantissa = roundedMantissa / 10
            exponent += 1
        }

        const mantissaString = String(roundedMantissa)

        if (mantissaString === '1') {
            return `10${toSuperscript(exponent)} попыток`
        }

        return `${mantissaString} × 10${toSuperscript(exponent)} попыток`
    }

    function toSuperscript(value) {
        return String(value).replace(/[0-9+\-]/g, character => SUPERSCRIPT_DIGITS[character] || character)
    }

    function translateFeedback(suggestions) {
        const parts = []

        if (Array.isArray(suggestions)) {
            for (const suggestion of suggestions) {
                parts.push(SUGGESTIONS[suggestion] || suggestion)
            }
        }
        replayAppearAnimation(suggestionsOutput)
        return parts.join('\n')
    }

    function replayAppearAnimation(element) {
        element.classList.remove('appear')
        void element.offsetWidth
        element.classList.add('appear')
    }

    function resetOutputs() {
        strengthFill.className = 'strenght_bar_fill'
        strengthCaption.textContent = ''
        entropyElement.textContent = ''
        slowHashCrackTimeOutput.textContent = ''
        fastHashCrackTimeOutput.textContent = ''
        attemptsOutput.textContent = ''
        suggestionsOutput.textContent = ''
    }

    function resetAll() {
        resetOutputs()
        passwordInput.value = ''
    }

    function renderStrengthScore(score) {
        strengthFill.className = 'strenght_bar_fill ' + SCORE_CLASSES[score]
        strengthCaption.textContent = SCORE_LABELS[score]
        replayAppearAnimation(strengthCaption)
    }

    function renderPasswordEntropy(password) {
        const entropy = Math.floor(password.length * Math.log2(94))
        entropyElement.textContent = `${entropy} ${getPluralForm(entropy, ['бит', 'бита', 'бит'])}`
        replayAppearAnimation(entropyElement)
    }

    async function checkPasswordStrength() {
        const passwordValue = passwordInput.value

        if (passwordValue.length === 0) {
            resetOutputs()
            return
        }

        if (passwordValue.length > MAX_PASSWORD_LENGTH) {
            resetOutputs()
            strengthCaption.textContent = `Ошибка: пароль длиннее ${MAX_PASSWORD_LENGTH} символов проверять не будем`
            return
        }

        if (typeof zxcvbn !== 'function') {
            resetOutputs()
            strengthCaption.textContent = 'Ошибка: библиотека zxcvbn не загружена'
            return
        }

        renderPasswordEntropy(passwordValue)

        try {
            const zxcvbnResult = await zxcvbn(passwordValue)
            renderStrengthScore(zxcvbnResult.score)

            const crackTimesSeconds = zxcvbnResult.crack_times_seconds
            fastHashCrackTimeOutput.textContent = formatDuration(
                crackTimesSeconds.offline_fast_hashing_1e10_per_second
            )
            slowHashCrackTimeOutput.textContent = formatDuration(
                crackTimesSeconds.offline_slow_hashing_1e4_per_second
            )

            replayAppearAnimation(fastHashCrackTimeOutput)
            replayAppearAnimation(slowHashCrackTimeOutput)

            const guessedAttempts = zxcvbnResult.guesses
            const suggestions = zxcvbnResult.feedback?.suggestions ?? []

            suggestionsOutput.textContent = translateFeedback(suggestions)
            replayAppearAnimation(suggestionsOutput)

            attemptsOutput.textContent = formatAttemptsCount(guessedAttempts)
            replayAppearAnimation(attemptsOutput)

        } catch (error) {
            console.error('Ошибка проверки пароля:', error)
            resetOutputs()
            strengthCaption.textContent = `Ошибка: ${error.message || error}`
        }
    }

    checkButton.addEventListener('click', checkPasswordStrength)
    // Обработчик «Очистить» регистрируется ровно один раз.
    clearButton.addEventListener('click', resetAll)
})()