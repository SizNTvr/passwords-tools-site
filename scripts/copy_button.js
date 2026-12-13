(() => {
    const FEEDBACK_DURATION_MS = 1500

    function copyWithTextareaFallback(text) {
        const textareaElement = document.createElement('textarea')
        textareaElement.value = text
        textareaElement.setAttribute('readonly', '')
        textareaElement.style.cssText = 'position:fixed;top:-9999px;left:-9999px;opacity:0;'
        document.body.appendChild(textareaElement)
        textareaElement.select()

        let isCopied = false
        try { isCopied = document.execCommand('copy') } catch { isCopied = false }
        document.body.removeChild(textareaElement)
        return isCopied
    }

    async function writeTextToClipboard(text) {
        if (navigator.clipboard && window.isSecureContext) {
            try {
                await navigator.clipboard.writeText(text)
                return true
            } catch {
                return copyWithTextareaFallback(text)
            }
        }
        return copyWithTextareaFallback(text)
    }

    function bindCopyButton(buttonId, sourceId) {
        const copyButton = document.getElementById(buttonId)
        const sourceElement = document.getElementById(sourceId)
        if (!copyButton || !sourceElement) return

        const originalButtonText = copyButton.textContent
        let resetTimerId = null

        function showCopyFeedback(stateClass, feedbackText) {
            if (resetTimerId) clearTimeout(resetTimerId)

            copyButton.classList.remove('copied', 'fail')
            copyButton.classList.add(stateClass)
            copyButton.textContent = feedbackText
            copyButton.disabled = true

            resetTimerId = setTimeout(() => {
                copyButton.classList.remove('copied', 'fail')
                copyButton.textContent = originalButtonText
                copyButton.disabled = false
                resetTimerId = null
            }, FEEDBACK_DURATION_MS)
        }

        copyButton.addEventListener('click', async () => {
            if (copyButton.disabled) return
            copyButton.disabled = true

            const textToCopy = (sourceElement.textContent || '').trim()
            if (!textToCopy) {
                showCopyFeedback('fail', 'Пароля нет!')
                return
            }

            const isCopied = await writeTextToClipboard(textToCopy)
            showCopyFeedback(
                isCopied ? 'copied' : 'fail',
                isCopied ? 'Скопировано' : 'Ошибка'
            )
        })
    }

    bindCopyButton('password_generator_copy', 'password_generator_output')
    bindCopyButton('phrase_password_generator_copy', 'phrase_password_generator_output')
})()
(() => {
    const FEEDBACK_DURATION_MS = 1500

    function copyWithTextareaFallback(text) {
        const textareaElement = document.createElement('textarea')
        textareaElement.value = text
        textareaElement.setAttribute('readonly', '')
        textareaElement.style.cssText = 'position:fixed;top:-9999px;left:-9999px;opacity:0;'
        document.body.appendChild(textareaElement)
        textareaElement.select()

        let isCopied = false
        try { isCopied = document.execCommand('copy') } catch { isCopied = false }
        document.body.removeChild(textareaElement)
        return isCopied
    }

    async function writeTextToClipboard(text) {
        if (navigator.clipboard && window.isSecureContext) {
            try {
                await navigator.clipboard.writeText(text)
                return true
            } catch {
                return copyWithTextareaFallback(text)
            }
        }
        return copyWithTextareaFallback(text)
    }

    function bindCopyButton(buttonId, sourceId) {
        const copyButton = document.getElementById(buttonId)
        const sourceElement = document.getElementById(sourceId)
        if (!copyButton || !sourceElement) return

        const originalButtonText = copyButton.textContent
        let resetTimerId = null

        function showCopyFeedback(stateClass, feedbackText) {
            if (resetTimerId) clearTimeout(resetTimerId)

            copyButton.classList.remove('copied', 'fail')
            copyButton.classList.add(stateClass)
            copyButton.textContent = feedbackText
            copyButton.disabled = true

            resetTimerId = setTimeout(() => {
                copyButton.classList.remove('copied', 'fail')
                copyButton.textContent = originalButtonText
                copyButton.disabled = false
                resetTimerId = null
            }, FEEDBACK_DURATION_MS)
        }

        copyButton.addEventListener('click', async () => {
            if (copyButton.disabled) return
            copyButton.disabled = true

            const textToCopy = (sourceElement.textContent || '').trim()
            if (!textToCopy) {
                showCopyFeedback('fail', 'Пароля нет!')
                return
            }

            const isCopied = await writeTextToClipboard(textToCopy)
            showCopyFeedback(
                isCopied ? 'copied' : 'fail',
                isCopied ? 'Скопировано' : 'Ошибка'
            )
        })
    }

    bindCopyButton('password_generator_copy', 'password_generator_output')
    bindCopyButton('phrase_password_generator_copy', 'phrase_password_generator_output')
})()