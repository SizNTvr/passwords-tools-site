import { textError, randomizer, pickItem, inputWithEnter, download } from './assets.js'

const phraseGenerateButton = document.getElementById('phrase_password_generator_start')
const phraseGeneratorInputLength = document.getElementById('phrase_password_generator_input')
const phraseGeneratorInputCount = document.getElementById('phrase_password_generator_count')
const phraseGeneratorOutputMain = document.getElementById('phrase_password_generator_output')
const phraseGeneratorButtonClear = document.getElementById('phrase_passwords_generator_clear')
const phrasePasswordButtonDownload = document.getElementById('phrase_password_generator_download')

function showError(err) {
    textError(err, {
        output: phraseGeneratorOutputMain,
        inputs: [
            { element: phraseGeneratorInputLength, value: '1' },
            { element: phraseGeneratorInputCount, value: '1' }
        ]
    })
}

phraseGeneratorButtonClear.addEventListener('click', () => showError(''))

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

inputWithEnter(phraseGeneratorInputLength, phraseGenerateButton)
inputWithEnter(phraseGeneratorInputCount, phraseGenerateButton)

let currentPasswords = null

if (phrasePasswordButtonDownload) {
    phrasePasswordButtonDownload.addEventListener('click', () => {
        if (!currentPasswords || currentPasswords.length === 0) {
            passwordGeneratorOutputMain.textContent = 'Пароли не сгенерированы!'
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
        passphraseParts.push(capitalize(pickItem(wordList)))
        do {
            randomInt = randomizer(10000)
        } while ((BLACK_LIST.includes(randomInt)));
        
        passphraseParts.push(String(randomInt))
        passphraseParts.push(pickItem(SEPARATORS))
        passphraseParts.push(pickItem(wordList))

        if (wordCount !== 1 && passwordsCount !== wordCount - 1) {
            passphraseParts.push(randomizer(10))
        }
    }

    return passphraseParts.join('')
}

phraseGenerateButton.addEventListener('click', async () => {
    phraseGenerateButton.disabled = true
    const passphrases = []

    try {
        let phraseCount = Number(phraseGeneratorInputCount.value)

        if (phraseCount <= 0 || !isFinite(phraseCount)) {
            showError('Введите целое число больше 0')
            return
        }

        for(let i = 0; i < phraseCount; i++) {
            let passphrase = await buildPassphrase(phraseGeneratorInputLength.value)
            passphrases.push(passphrase)
        }

        currentPasswords = passphrases

    } catch (error) {
        console.error(error)
        showError(error)
    } finally {
        phraseGenerateButton.disabled = false
    }
    phraseGeneratorOutputMain.textContent = passphrases.join('\n')
    phraseGeneratorOutputMain.classList.remove('appear')
    void phraseGeneratorOutputMain.offsetWidth
    phraseGeneratorOutputMain.classList.add('appear')
})