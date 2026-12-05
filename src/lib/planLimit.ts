// Quando a API responde 402 com `code: plan_limit`, avisamos a interface inteira
// (o UpgradeModal escuta). O erro continua chegando a quem fez a chamada.

export interface PlanLimitInfo {
  kind: string;
  label: string;
  plan: string;
  planName: string;
  limit: number | null;
  used: number | null;
  upgradeTo: string | null;
  pack: string | null;
  upgradeUrl: string;
  message: string;
}

export const PLAN_LIMIT_EVENT = 'docwallet:plan-limit';

let installed = false;

export const installPlanLimitInterceptor = () => {
  if (installed || typeof window === 'undefined' || !window.fetch) return;
  installed = true;
  const original = window.fetch.bind(window);
  window.fetch = async (...args: Parameters<typeof fetch>) => {
    const response = await original(...args);
    if (response.status === 402) {
      response
        .clone()
        .json()
        .then((data) => {
          if (data?.code !== 'plan_limit' || !data.limit) return;
          window.dispatchEvent(
            new CustomEvent<PlanLimitInfo>(PLAN_LIMIT_EVENT, {
              detail: { ...data.limit, message: data.error || '' },
            }),
          );
        })
        .catch(() => undefined);
    }
    return response;
  };
};
