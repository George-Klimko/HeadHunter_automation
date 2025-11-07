
export class ScrollClickButton {

    async scroll(button) {
        await button.evaluate(b => b.scrollIntoView({ behavior: 'smooth', block: 'center' }));
    }

    async click(button) {
        await button.evaluate(b => b.scrollIntoView({ behavior: 'smooth', block: 'center' }));
        await button.click()
    }

    async scrollClick(button) {
        await button.evaluate(b => b.scrollIntoView({ behavior: 'smooth', block: 'center' }));
        await button.evaluate(b => b.click());
    }
}