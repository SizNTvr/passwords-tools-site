import { textError, 
        randomizer, 
        pickItem, 
        inputWithEnter, 
        download, 
        preview, 
        validate,
        clearFields, 
        appear} 
    from './assets.js'

const phraseGenerateButton = document.getElementById('phrase_password_generator_start')
const phraseGeneratorInputLength = document.getElementById('phrase_password_generator_input')
const phraseGeneratorInputCount = document.getElementById('phrase_password_generator_count')
const phraseGeneratorOutputMain = document.getElementById('phrase_password_generator_output')
const phraseGeneratorButtonClear = document.getElementById('phrase_passwords_generator_clear')
const phrasePasswordButtonDownload = document.getElementById('phrase_password_generator_download')

function getPhraseOptions() {
    return {
        useFirstUpper: document.getElementById('useFirstUpper_phraseGenerator').checked,
        useRandomRegister: document.getElementById('useRandomRegister_phraseGenerator').checked,
        useLeadingZeros: document.getElementById('useLeadingZeros_phraseGenerator').checked
    }
}

function showError(err) {
    textError(err, {
        output: phraseGeneratorOutputMain,
        inputs: [
            { element: phraseGeneratorInputLength, value: '1' },
            { element: phraseGeneratorInputCount, value: '1' }
        ]
    })
}

phraseGeneratorButtonClear.addEventListener('click', () => {
    clearFields({
        output: phraseGeneratorOutputMain,
        inputs: [
            { element: phraseGeneratorInputLength, value: '1' },
            { element: phraseGeneratorInputCount, value: '1' }
        ]
    })
})

function toRandomRegister(word) {
    let newWord = ''
    for (const ch of word) {
        newWord += randomizer(2) === 1 ? ch.toUpperCase() : ch.toLowerCase()
    }
    return newWord
}
 
function applyCase(word, { useFirstUpper, useRandomRegister }) {
    if (!useFirstUpper && !useRandomRegister) return word
    if (useFirstUpper && !useRandomRegister) {
        return word[0].toUpperCase() + word.slice(1).toLowerCase()
    }
    if (useFirstUpper && useRandomRegister) {
        return word[0].toUpperCase() + toRandomRegister(word.slice(1))
    }
    return toRandomRegister(word)
}


phraseGenerateButton.addEventListener('click', async () => {
    const wordCount = Number(phraseGeneratorInputLength.value.trim())
    const phraseCount = Number(phraseGeneratorInputCount.value.trim())

    if (!validate(wordCount, 1, 16)) {
        showError('Введите целое число от 1 до 16 в поле длины пароля')
        return
    }
    if (!validate(phraseCount, 1, 500)) {
        showError('Введите целое число от 1 до 500 в поле количества паролей')
        return
    }

    const options = getPhraseOptions()

    phraseGenerateButton.disabled = true
    const passphrases = []
    try {
        for (let i = 0; i < phraseCount; i++) {
            passphrases.push(await buildPassphrase(wordCount, options))
        }
        currentPasswords = passphrases
    } catch (error) {
        console.error(error)
        showError(error.message)
        return
    } finally {
        phraseGenerateButton.disabled = false
    }

    preview(phraseGeneratorOutputMain, passphrases)
    appear(phraseGeneratorOutputMain)
})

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

inputWithEnter(phraseGeneratorInputLength, phraseGenerateButton)
inputWithEnter(phraseGeneratorInputCount, phraseGenerateButton)

let currentPasswords = null

if (phrasePasswordButtonDownload) {
    phrasePasswordButtonDownload.addEventListener('click', () => {
        if (!currentPasswords || currentPasswords.length === 0) {
            phraseGeneratorOutputMain.textContent = 'Пароли не сгенерированы!'
            return
        }
        download(currentPasswords.join('\n'), 'phrase-passwords.txt')
    })
}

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

function parseWordCount(rawValue) {
    const wordCount = Number(rawValue)
    return wordCount
}

function addLeadingZeros(number, { useLeadingZeros }) {
    number = String(number)
    if(useLeadingZeros) {
        let countLeadingZeros = 4 - number.length
        return "0".repeat(countLeadingZeros) + number
    }
    return number
}

async function buildPassphrase(rawValue, options) {
    const wordCount = parseWordCount(rawValue)
    const wordList = await loadWordList()
    const passphraseParts = []

    for (let passwordsCount = 0; passwordsCount < wordCount; passwordsCount++) {
        let randomInt
        passphraseParts.push(applyCase(pickItem(wordList), options))
        do {
            randomInt = randomizer(10000)
        } while (BLACK_LIST.includes(randomInt))
        
        passphraseParts.push(addLeadingZeros(randomInt, options))
        passphraseParts.push(pickItem(SEPARATORS))
        passphraseParts.push(applyCase(pickItem(wordList), options))

        if (wordCount !== 1 && passwordsCount !== wordCount - 1) {
            passphraseParts.push(randomizer(10))
        }
    }

    return passphraseParts.join('')
}