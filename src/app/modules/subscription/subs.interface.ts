
export type Tsubscription = {
    plan: 'premium' | 'basic' | 'trial';
    plan_key : 'free_trial_plan' | 'premium_plan' | 'vip_plan';
    duration: 30 | 365 | 7,
    rings: 1 | 3 | 'unlimited',
    flowers: 1 | 3 | 'unlimited',
    price: number,
    features: string[],
    isDeleted: boolean,
}