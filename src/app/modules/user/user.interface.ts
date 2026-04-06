import { Types } from "mongoose"

export type Taddress = {
    type: 'Point',
    coordinates: number[]
}

export type Tuser = {
    name: string,
    email: string,
    phoneNumber: string,
    password: string,
    profileImage: string,
    photos: string[],
    address: Taddress,
    birthday: Date,
    age: number,
    gender: 'male' | 'female',
    height: { unit: 'cm' | 'ft', value: string },
    orientation: 'loseWeight' | 'maintainWeight' | 'gainWeight' | 'notSpecified',
    relationshipStatus: 'single' | 'married' | 'complicated' | 'preferNotToSay' | 'divorced' | 'widowed' | 'separated' | 'inARelationship' | 'engaged',
    aboutMe: string,
    socialLinks: {
        facebook?: string,
        twitter?: string,
        instagram?: string,
        linkedIn?: string,
        pinterest?: string,
        youtube?: string,
        website?: string,
    },
    friends: Types.ObjectId[];
    savedUser: Types.ObjectId[];
    blockedUsers: Types.ObjectId[];
    blockedMe: Types.ObjectId[];
    planType: 'basic' | 'premium' | 'trial';
    plan_key : 'free_trial_plan' | 'premium_plan' | 'vip_plan';
    expiredAt: Date | null;
    subscriptionStatus: 'active' | 'inactive';
    transectionId?: string | null;
    role: 'user' | 'admin';
    flowers: 1 | 3 | 'unlimited';
    rings: 1 | 3 | 'unlimited';
    like : [Types.ObjectId];
    likedMe : [Types.ObjectId]
    dislike : [Types.ObjectId];
    dislikedMe : [Types.ObjectId]
    fcmToken : string;
    isCompelete: boolean;
    isEmailVerified: boolean;
    isDeleted: boolean;
    isActive: boolean
}