
export class Delay {
    async delay(mSek) {
        await new Promise(resolve => setTimeout(resolve, mSek));
    }
}