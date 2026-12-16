function textError(err, file) {
    if (file == 'password') {

    }
    if (file == 'phrase') {
        phrasesCount.value = '1'
        wordCountInput.value = '1'
    }
    
    phraseOutputElement.textContent = err
    phraseOutputElement.classList.remove('appear')
    void phraseOutputElement.offsetWidth
    phraseOutputElement.classList.add('appear')
}