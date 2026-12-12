const passwordOutputElement = document.getElementById('password_generator_output')
const passwordLengthInput = document.getElementById('password_generator_input')
const passwordClearButton = document.getElementById('password_generator_clear')

function clearPasswordGeneratorFields() {
    passwordLengthInput.value = ''
    passwordOutputElement.textContent = ''
}

passwordClearButton.addEventListener('click', clearPasswordGeneratorFields)

passwordLengthInput.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') {
        event.preventDefault()
        generateButton.click()
    }
})

function initPasswordGenerator() {
    const generateButton = document.getElementById('password_generator_start')
    if (!generateButton) return

    generateButton.addEventListener('click', handlePasswordGeneration)

    function handlePasswordGeneration() {
        const includeLowercase = document.getElementById('useLower_generator').checked
        const includeUppercase = document.getElementById('useUpper_generator').checked
        const includeDigits = document.getElementById('useDigits_generator').checked
        const includeSymbols = document.getElementById('useSymbols_generator').checked
        const excludeSimilarCharacters = !document.getElementById('useSimilar_generator').checked
        const includeSpaces = document.getElementById('useSpaces_generator').checked

        function generatePassword() {
            const passwordLength = Number(passwordLengthInput.value.trim())

            if (!Number.isInteger(passwordLength) || passwordLength < 4 || passwordLength > 512) {
                alert('Длина пароля должна содержать только целые числа от 4 до 512!')
                passwordLengthInput.value = ''
                passwordOutputElement.textContent = ''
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
                alert('Выберите хотя бы один тип символов!')
                passwordOutputElement.textContent = ''
                return
            }

            if (passwordLength < selectedTypeCount) {
                alert('Длина пароля не может быть меньше количества выбранных типов символов!')
                return
            }

            function getSecureRandomIndex(max) {
                if (!Number.isInteger(max) || max <= 0) {
                    throw new Error('getSecureRandomIndex: max must be positive')
                }

                const rejectionLimit = Math.floor(0x100000000 / max) * max
                const randomBuffer = new Uint32Array(1)
                let randomValue

                do {
                    window.crypto.getRandomValues(randomBuffer)
                    randomValue = randomBuffer[0]
                } while (randomValue >= rejectionLimit)

                return randomValue % max
            }

            function buildPasswordCharacters(length) {
                const LOWERCASE_VARIANTS = [
                    'abcdefghijklmnopqrstuvwxyz',
                    'abcdefghjkmnpqrstuvwxyz',
                    ''
                ]

                const UPPERCASE_VARIANTS = [
                    'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
                    'ABCDEFGHJKMNPQRSTUVWXYZ',
                    ''
                ]

                const DIGIT_VARIANTS = [
                    '0123456789',
                    '23456789',
                    ''
                ]

                const SYMBOL_VARIANTS = [
                    '!@#$%^&*()-_=+[]{};:,.<>/?|~`"\'\\',
                    '!@#$%^&*()-_=+[]{};:,.<>/?~\\',
                    ''
                ]

                const SPACE_VARIANTS = [
                    ' ',
                    ' ',
                    ''
                ]

                function getCharacterSetForType(variants, isTypeEnabled, shouldExcludeSimilar) {
                    if (!isTypeEnabled) return ''
                    return shouldExcludeSimilar ? variants[1] : variants[0]
                }

                const lowercaseCharacters = getCharacterSetForType(
                    LOWERCASE_VARIANTS,
                    includeLowercase,
                    excludeSimilarCharacters
                )

                const uppercaseCharacters = getCharacterSetForType(
                    UPPERCASE_VARIANTS,
                    includeUppercase,
                    excludeSimilarCharacters
                )

                const digitCharacters = getCharacterSetForType(
                    DIGIT_VARIANTS,
                    includeDigits,
                    excludeSimilarCharacters
                )

                const symbolCharacters = getCharacterSetForType(
                    SYMBOL_VARIANTS,
                    includeSymbols,
                    excludeSimilarCharacters
                )

                const spaceCharacters = getCharacterSetForType(
                    SPACE_VARIANTS,
                    includeSpaces,
                    excludeSimilarCharacters
                )

                const characterSets = [
                    lowercaseCharacters,
                    uppercaseCharacters,
                    digitCharacters,
                    symbolCharacters,
                    spaceCharacters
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

                const MAX_GENERATION_ATTEMPTS = 100000

                for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
                    const characters = new Array(length)

                    for (let index = 0; index < length; index++) {
                        characters[index] = allCharacters[getSecureRandomIndex(allCharacters.length)]
                    }

                    if (containsAllSelectedTypes(characters)) return characters
                }

                throw new Error('Не удалось сгенерировать пароль с нужными типами символов')
            }

            function shuffleCharacters(characters) {
                for (let index = characters.length - 1; index > 0; index--) {
                    const randomIndex = getSecureRandomIndex(index + 1)
                    const swapTemp = characters[index]

                    characters[index] = characters[randomIndex]
                    characters[randomIndex] = swapTemp
                }

                return characters
            }
            function renderPassword(characters) {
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

                passwordOutputElement.textContent = generatedPassword
                passwordOutputElement.classList.remove('appear')
                void passwordOutputElement.offsetWidth
                passwordOutputElement.classList.add('appear')
            }

            const passwordCharacters = buildPasswordCharacters(passwordLength)
            renderPassword(passwordCharacters)
        }

        generatePassword()
    }
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initPasswordGenerator)
} else {
    initPasswordGenerator()
}