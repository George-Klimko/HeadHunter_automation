// ProcessManager.js
export class ProcessManager {
    constructor() {
        this.processes = new Map();
        this.isStopping = false;
    }

    registerProcess(name, process) {
        this.processes.set(name, {
            process,
            stop: null,
            status: 'running'
        });
    }

    registerStopper(name, stopFunction) {
        const proc = this.processes.get(name);
        if (proc) {
            proc.stop = stopFunction;
        }
    }

    async stopAll() {
        if (this.isStopping) return;
        
        this.isStopping = true;
        console.log('🛑 Начинаем остановку всех процессов...');

        // Останавливаем в обратном порядке
        const processNames = Array.from(this.processes.keys()).reverse();
        
        for (const name of processNames) {
            const proc = this.processes.get(name);
            if (proc && proc.stop && proc.status === 'running') {
                try {
                    console.log(`⏹️ Останавливаем: ${name}`);
                    proc.status = 'stopping';
                    await proc.stop();
                    proc.status = 'stopped';
                    console.log(`✅ Остановлен: ${name}`);
                } catch (error) {
                    console.error(`❌ Ошибка остановки ${name}:`, error);
                }
            }
        }

        this.processes.clear();
        this.isStopping = false;
        console.log('✅ Все процессы остановлены');
    }

    getProcessStatus(name) {
        const proc = this.processes.get(name);
        return proc ? proc.status : 'not_found';
    }

    forceStop() {
        console.log('🛑 Принудительная остановка...');
        this.processes.clear();
        // В крайнем случае - завершаем процесс
        if (typeof process !== 'undefined') {
            process.exit(0);
        }
    }
}