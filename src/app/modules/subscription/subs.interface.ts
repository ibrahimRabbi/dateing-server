
export type Tsubscription = {
    plan: 'premium' | 'basic' | 'trial',
    duration: 30 | 365 | 7,
    rings: 1 | 3 | 'unlimited',
    flowers: 1 | 3 | 'unlimited',
    price: number,
    features: string[],
    isDeleted: boolean,
}