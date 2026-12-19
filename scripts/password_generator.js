import { textError, 
        randomizer, 
        inputWithEnter, 
        download, 
        preview, 
        validate,
        clearFields } 
    from './assets.js'

const passwordGeneratorOutputMain = document.getElementById('password_generator_output')
const passwordGeneratorInputLength = document.getElementById('password_generator_input')
const passwordGeneratorInputCount = document.getElementById('password_generator_count')
const passwordGeneratorButtonClear = document.getElementById('password_generator_clear')
const passwordGeneratorButtonStart = document.getElementById('password_generator_start')
const passwordGeneratorButtonDownload = document.getElementById('password_generator_download')

if (passwordGeneratorButtonClear) {
    passwordGeneratorButtonClear.addEventListener('click', () => {
        clearFields({
            output: passwordGeneratorOutputMain,
            inputs: [
                { element: passwordGeneratorInputLength, value: '16' },
                { element: passwordGeneratorInputCount, value: '1' }
            ]
        })
    })
}

inputWithEnter(passwordGeneratorInputLength, passwordGeneratorButtonStart)
inputWithEnter(passwordGeneratorInputCount, passwordGeneratorButtonStart)

let currentPasswords = null

if (passwordGeneratorButtonDownload) {
    passwordGeneratorButtonDownload.addEventListener('click', () => {
        if (!currentPasswords || currentPasswords.length === 0) {
            passwordGeneratorOutputMain.textContent = 'Пароли не сгенерированы!'
            return
        }
        download(currentPasswords.join('\n'), 'passwords.txt')
    })
}

function showError(err) {
    textError(err, {
        output: passwordGeneratorOutputMain,
        inputs: [
            { element: passwordGeneratorInputLength, value: '16' },
            { element: passwordGeneratorInputCount, value: '1' }
        ]
    })
}

function initPasswordGenerator() {
    if (!passwordGeneratorButtonStart) return

    passwordGeneratorButtonStart.addEventListener('click', handlePasswordGeneration)

    function handlePasswordGeneration() {
        const includeLowercase = document.getElementById('useLower_generator').checked
        const includeUppercase = document.getElementById('useUpper_generator').checked
        const includeDigits = document.getElementById('useDigits_generator').checked
        const includeSymbols = document.getElementById('useSymbols_generator').checked
        const excludeSimilarCharacters = !document.getElementById('useSimilar_generator').checked
        const includeSpaces = document.getElementById('useSpaces_generator').checked

        const passwordLength = Number(passwordGeneratorInputLength.value.trim())
        const passwordCount = Number(passwordGeneratorInputCount.value.trim())

        if (validate(passwordLength, 8, 512) === false) {
            showError('Введите целое число больше 0 и меньше 512 в поле длины пароля')
            return
        }

        if (validate(passwordCount, 1, 500) === false) {
            showError('Введите целое число больше 0 и меньше 500 в поле с количеством паролей')
            return
        }

        const selectedTypeCount = [
            includeLowercase,
            includeUppercase,
            includeDigits,
            includeSymbols,
            includeSpaces
        ].filter(Boolean).length

        if (selectedTypeCount === 0) {
            showError('Выберите хотя бы один тип символов!')
            return
        }
        
        if (selectedTypeCount === 1 && includeSpaces == 1) {
            showError('Пароль не может состоять только из пробелов')
            return
        }

        const LOWERCASE_VARIANTS = [
            'abcdefghijklmnopqrstuvwxyz',
            'abcdefghjkmnpqrstuvwxyz'
        ]
        const UPPERCASE_VARIANTS = [
            'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
            'ABCDEFGHJKMNPQRSTUVWXYZ'
        ]
        const DIGIT_VARIANTS = [
            '0123456789',
            '23456789'
        ]
        const SYMBOL_VARIANTS = [
            '!@#$%^&*()-_=+[]{};:,.<>/?|~`"\'\\',
            '!@#$%^&*()-_=+[]{};:,.<>/?~\\'
        ]
        const SPACE_VARIANTS = [' ', ' ']

        function getCharacterSetForType(variants, isTypeEnabled, shouldExcludeSimilar) {
            if (!isTypeEnabled) return ''
            return shouldExcludeSimilar ? variants[1] : variants[0]
        }

        const characterSets = [
            getCharacterSetForType(LOWERCASE_VARIANTS, includeLowercase, excludeSimilarCharacters),
            getCharacterSetForType(UPPERCASE_VARIANTS, includeUppercase, excludeSimilarCharacters),
            getCharacterSetForType(DIGIT_VARIANTS, includeDigits, excludeSimilarCharacters),
            getCharacterSetForType(SYMBOL_VARIANTS, includeSymbols, excludeSimilarCharacters),
            getCharacterSetForType(SPACE_VARIANTS, includeSpaces, excludeSimilarCharacters)
        ].filter(characterSet => characterSet.length > 0)

        const allCharacters = characterSets.join('')

        const characterSetIndexByChar = new Map()
        characterSets.forEach((characterSet, setIndex) => {
            for (const character of characterSet) {
                characterSetIndexByChar.set(character, setIndex)
            }
        })

        function containsAllSelectedTypes(characters) {
            const seenTypes = new Uint8Array(characterSets.length)
            let remainingTypes = characterSets.length

            for (let index = 0; index < characters.length; index++) {
                const setIndex = characterSetIndexByChar.get(characters[index])
                if (setIndex !== undefined && seenTypes[setIndex] === 0) {
                    seenTypes[setIndex] = 1
                    if (--remainingTypes === 0) return true
                }
            }

            return false
        }

        function buildPasswordCharacters(length) {
            const MAX_GENERATION_ATTEMPTS = 100000

            for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
                const characters = new Array(length)

                for (let index = 0; index < length; index++) {
                    characters[index] = allCharacters[randomizer(allCharacters.length)]
                }

                if (containsAllSelectedTypes(characters)) return characters
            }

            showError('Не удалось сгенерировать пароль с нужными типами символов')
            return 1
        }

        function shuffleCharacters(characters) {
            for (let index = characters.length - 1; index > 0; index--) {
                const randomIndex = randomizer(index + 1)
                const swapTemp = characters[index]
                characters[index] = characters[randomIndex]
                characters[randomIndex] = swapTemp
            }

            return characters
        }

        function generatePassword() {
            const characters = buildPasswordCharacters(passwordLength)

            let generatedPassword
            let attempt = 0
            const MAX_ATTEMPTS = 1000

            do {
                generatedPassword = shuffleCharacters(characters).join('')
                attempt++
            } while (
                attempt < MAX_ATTEMPTS &&
                generatedPassword !== generatedPassword.trim()
            )

            return generatedPassword
        }

        try {
            const passwords = []
            for (let i = 0; i < passwordCount; i++) {
                passwords.push(generatePassword())
            }

            currentPasswords = passwords
            preview(passwordGeneratorOutputMain, passwords)
        } catch (error) {
            showError(error.message)
            return
        }


        passwordGeneratorOutputMain.classList.remove('appear')
        void passwordGeneratorOutputMain.offsetWidth
        passwordGeneratorOutputMain.classList.add('appear')
    }
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initPasswordGenerator)
} else {
    initPasswordGenerator()
}