const phraseGenerateButton = document.getElementById('phrase_password_generator_start')
const wordCountInput = document.getElementById('phrase_password_generator_input')
const phraseOutputElement = document.getElementById('phrase_password_generator_output')
const phraseClearButton = document.getElementById('phrase_passwords_generator_clear')

function clearPhraseGeneratorFields() {
    wordCountInput.value = ''
    phraseOutputElement.textContent = ''
}

phraseClearButton.addEventListener('click', clearPhraseGeneratorFields)

const MIN_WORD_COUNT = 2
const MAX_WORD_COUNT = 32
const SEPARATORS = [
    '!', '@', '#', '$', '%', '^', '&', '*',
    '(', ')', '-', '_', '+', '=', '~', '[', 
    '{', ']', '}', ';', ':', '<', '>', '\\', 
    '?', '/', '0', '1', '2', '3', '4', '5',
    '6', '7', '8', '9'
]

const capitalizeWordsCheckbox = document.getElementById('camelCase_phrase_generator')
const separatorsCheckbox = document.getElementById('useSeparators_phrase_generator')
let cachedWordList = null

wordCountInput.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') {
        event.preventDefault()
        phraseGenerateButton.click()
    }
})

async function loadWordList() {
    if (cachedWordList) return cachedWordList

    const response = await fetch('./scripts/words.json')
    if (!response.ok) throw new Error('Не удалось загрузить словарь')

    const wordList = await response.json()
    if (!Array.isArray(wordList) || wordList.length === 0) {
        throw new Error('Словарь пуст или имеет неверный формат')
    }

    cachedWordList = wordList
    return cachedWordList
}

function getSecureRandomInt(max) {
    if (!Number.isFinite(max) || max <= 0) {
        throw new Error('getSecureRandomInt: max должен быть > 0')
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

function formatWordCase(word, preserveCapitalization) {
    if (preserveCapitalization === true) {
        return word
    } else {
        return word.toLowerCase()
    }
}

function parseWordCount(rawValue) {
    const wordCount = Number(rawValue)

    if (!Number.isInteger(wordCount) || wordCount < MIN_WORD_COUNT || wordCount > MAX_WORD_COUNT) {
        throw new Error(
            `Количество слов — целое число от ${MIN_WORD_COUNT} до ${MAX_WORD_COUNT}`
        )
    }

    return wordCount
}

async function buildPassphrase(rawValue) {
    const wordCount = parseWordCount(rawValue)
    const wordList = await loadWordList()
    const preserveCapitalization = capitalizeWordsCheckbox.checked
    const includeSeparators = separatorsCheckbox.checked
    const passphraseParts = []
    
    for (let index = 0; index < wordCount; index++) {
        passphraseParts.push(formatWordCase(pickRandomItem(wordList), preserveCapitalization))

        if (index < wordCount - 1) {
            passphraseParts.push(includeSeparators ? pickRandomItem(SEPARATORS) : '')
        }
    }

    return passphraseParts.join('')
}

function renderPassphrase(text) {
    if ('value' in phraseOutputElement) {
        phraseOutputElement.textContent = text
    } else {
        phraseOutputElement.textContent = text
    }

    phraseOutputElement.classList.remove('appear')
    void phraseOutputElement.offsetWidth
    phraseOutputElement.classList.add('appear')
}

phraseGenerateButton.addEventListener('click', async () => {
    phraseGenerateButton.disabled = true
    renderPassphrase('Генерация…')

    try {
        const passphrase = await buildPassphrase(wordCountInput.value)
        renderPassphrase(passphrase)
    } catch (error) {
        console.error(error)
        renderPassphrase('')
        alert(error.message)
    } finally {
        phraseGenerateButton.disabled = false
    }
})