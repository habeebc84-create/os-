import { compareAllAlgorithms, runMultiCoreSimulation } from './schedulerEngine';
import type { CompareResponse, SimResult } from './schedulerEngine';
import type { SchedulerJob } from './schedulerWorker';

export function runSchedulerJob(job: Extract<SchedulerJob, { kind: 'simulate' }>): Promise<SimResult>;
export function runSchedulerJob(job: Extract<SchedulerJob, { kind: 'compare' }>): Promise<CompareResponse>;
export async function runSchedulerJob(job: SchedulerJob): Promise<SimResult | CompareResponse> {
  if (typeof Worker !== 'undefined') {
    try {
      return await new Promise<SimResult | CompareResponse>((resolve, reject) => {
        const worker = new Worker(new URL('./schedulerWorker.ts', import.meta.url), { type: 'module' });
        const timeout = window.setTimeout(fail, 15000);

        function cleanup() {
          window.clearTimeout(timeout);
          worker.terminate();
        }

        function fail(event?: Event) {
          event?.preventDefault();
          cleanup();
          reject(new Error('The scheduler worker failed.'));
        }

        worker.onmessage = (event: MessageEvent<SimResult | CompareResponse>) => {
          cleanup();
          resolve(event.data);
        };
        worker.onerror = fail;
        worker.onmessageerror = fail;
        try {
          worker.postMessage(job);
        } catch {
          fail();
        }
      });
    } catch {
      // The scheduler can still run when the browser blocks workers or a deployed worker asset is unavailable.
    }
  }
  return job.kind === 'simulate'
    ? runMultiCoreSimulation(...job.args)
    : compareAllAlgorithms(...job.args, false);
}
