    import { textError } from './assets.js';

    const phraseGenerateButton = document.getElementById('phrase_password_generator_start')
    const wordCountInput = document.getElementById('phrase_password_generator_input')
    const phraseCountInput = document.getElementById('phrase_password_generator_count')
    const phraseOutputElement = document.getElementById('phrase_password_generator_output')
    const phraseClearButton = document.getElementById('phrase_passwords_generator_clear')

    function showError(err) {
        textError(err, {
            output: phraseOutputElement,
            inputs: [
                { element: wordCountInput, value: '1' },
                { element: phraseCountInput, value: '1' }
            ]
        })
    }

    phraseClearButton.addEventListener('click', () => showError(''))

    const MIN_WORD_COUNT = 1
    const MAX_WORD_COUNT = 16
    const SEPARATORS = [
        '!', '@', '#', '$', '%', '^', '&', '*',
        '(', ')', '-', '_', '+', '=', '~', '[', 
        '{', ']', '}', ';', ':', '<', '>', '\\', 
        '?', '/'
    ]

    const BLACK_LIST = [1234, 1111, 0, 1, 1342, 1212, 
    2222, 4444, 1122, 1986, 2020, 7777, 5555, 1989, 
    9999, 6969, 2004, 1010, 4321, 6666, 1984, 1987, 
    1985, 8888, 2000, 1980, 1988, 1982, 2580, 1313, 
    1990, 1991, 1983, 1978, 1979, 1995, 1994, 1977, 
    1981, 3333, 1975, 2005, 1993, 1976, 1996, 2002, 
    1973, 2486, 1998, 1974]

    let cachedWordList = null

    wordCountInput.addEventListener('keydown', (event) => {
        if (event.key === 'Enter') {
            event.preventDefault()
            phraseGenerateButton.click()
        }
    })

    phraseCountInput.addEventListener('keydown', (event) => {
        if (event.key === 'Enter') {
            event.preventDefault()
            phraseGenerateButton.click()
        }
    })

    async function loadWordList() {
        if (cachedWordList) return cachedWordList

        const response = await fetch('./scripts/eff_large_wordlist.txt')
        if (!response.ok) showError('Не удалось загрузить словарь')

        const raw = await response.text()
        const wordList = raw
            .split(/\r?\n/)
            .map(line => line.trim())
            .filter(Boolean)
            .map(line => {
                const parts = line.split(/\s+/)
                return parts[1] 
            })
            .filter(Boolean)

        if (wordList.length !== 7776) {
            showError(`Словарь имеет неверный формат, получено ${wordList.length} слов`)
        }

        cachedWordList = wordList
        return cachedWordList
    }
    function getSecureRandomInt(max) {
        if (!Number.isFinite(max) || max <= 0) {
            showError('getSecureRandomInt: max должен быть > 0')
            return
        }

        const UINT32_RANGE = 2 ** 32
        const rejectionLimit = Math.floor(UINT32_RANGE / max) * max
        const randomBuffer = new Uint32Array(1)
        let randomValue

        do {
            crypto.getRandomValues(randomBuffer)
            randomValue = randomBuffer[0]
        } while (randomValue >= rejectionLimit)

        return randomValue % max
    }

    const pickRandomItem = (items) => items[getSecureRandomInt(items.length)]

    function parseWordCount(rawValue) {
        const wordCount = Number(rawValue)

        if (!Number.isInteger(wordCount) || wordCount < MIN_WORD_COUNT || wordCount > MAX_WORD_COUNT) {
            showError(`Количество слов может быть только целым числом от ${MIN_WORD_COUNT} до ${MAX_WORD_COUNT}`)
            return
        }

        return wordCount
    }

    function capitalize(word) {
        return word[0].toUpperCase() + word.slice(1).toLowerCase()
    }

    async function buildPassphrase(rawValue) {
        const wordCount = parseWordCount(rawValue)
        const wordList = await loadWordList()
        const passphraseParts = []
        
        for (let passwordsCount = 0; passwordsCount < wordCount; passwordsCount++) {
            let randomInt
            passphraseParts.push(capitalize(pickRandomItem(wordList)))
            do {
                randomInt = getSecureRandomInt(10000)
            } while ((BLACK_LIST.includes(randomInt)));
            
            passphraseParts.push(String(randomInt))
            passphraseParts.push(pickRandomItem(SEPARATORS))
            passphraseParts.push(pickRandomItem(wordList))

            if (wordCount !== 1 && passwordsCount !== wordCount - 1) {
                passphraseParts.push(getSecureRandomInt(10))
            }
        }

        return passphraseParts.join('')
    }

    function renderPassphrase(text) {
        phraseOutputElement.textContent = text
        phraseOutputElement.classList.remove('appear')
        void phraseOutputElement.offsetWidth
        phraseOutputElement.classList.add('appear')
    }

    phraseGenerateButton.addEventListener('click', async () => {
        phraseGenerateButton.disabled = true
        renderPassphrase('Генерация…')

        try {
            let phraseCount = Number(phraseCountInput.value)
            let passphrases = ''

            if (phraseCount <= 0 || !isFinite(phraseCount)) {
                showError('Введите целое число больше 0')
                return
            }

            for(let i = 0; i < phraseCount; i++) {
                let passphrase = await buildPassphrase(wordCountInput.value)
                passphrases += passphrase + '\n'
                renderPassphrase(passphrases)
            }
        } catch (error) {
            console.error(error)
            showError(error)
        } finally {
            phraseGenerateButton.disabled = false
        }
    })