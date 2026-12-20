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

const options = {
    RandomRegister: document.getElementById('useRandomRegister_phraseGenerator').checked,
    FirstUpper: document.getElementById('useFirstUpper_phraseGenerator').checked,
    LeadingZeros: document.getElementById('useLeadingZeros_phraseGenerator').checked,
}
