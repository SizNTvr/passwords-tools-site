
export function textError(err, { output, inputs = [], resetValue = '1', reset } = {}) {
    for (const item of inputs) {
        if (item instanceof HTMLElement) {
               item.value = resetValue;
        } else if (item.element) {
            item.element.value = item.value !== undefined ? item.value : resetValue;
        }
    }


    if (!output) return;

    output.textContent = err;
    output.classList.remove('appear');
    void output.offsetWidth;
    output.classList.add('appear');
}