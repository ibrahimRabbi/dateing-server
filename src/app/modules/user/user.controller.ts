import { NextFunction, Request, RequestHandler, Response } from "express";
import { createUserServices, signUpOtpServices, } from "./user.services";
import status from "http-status";
import { catchAsync } from "../../helper/catchAsync";
import userModel from "./user.model";
import { Tuser } from "./user.interface";
import subscriptionModel from "../subscription/subs.model";
import { uploadImage } from "../../helper/imageUploader";
import mongoose from "mongoose";
import purchesModel from "../purches/purches.model";
import { Tpurchess } from "../purches/purches.interface";



export const createUserController = catchAsync(async (req: Request, res: Response, next: NextFunction) => {

    const createUser = await createUserServices(req?.body)
    if (!createUser) {
        throw new Error('faild to create user')
    }

    res.status(status.OK).json({
        success: true,
        status: status.OK,
        message: 'has been sent verification code to your email',
        verificationToken: createUser
    })

})

export const signUpOtpController = catchAsync(async (req: Request, res: Response, next: NextFunction) => {

    const createUser = await signUpOtpServices(req)
    if (!createUser) {
        throw new Error('faild to create user')
    }

    res.status(status.OK).json({
        success: true,
        status: status.OK,
        message: 'user created successfully',
        ...createUser
    })

})

export const getSingleUserController = catchAsync(async (req: Request, res: Response, next: NextFunction) => {

    const findingUser = await userModel.findById(req?.params?.id).populate('likedMe', 'name email profileImage').populate('like', 'name email profileImage').select('-password')
    if (!findingUser) {
        throw new Error('user not found')
    }

    res.status(status.OK).json({
        success: true,
        status: status.OK,
        message: 'user retrived successfully',
        data: findingUser
    })

})

export const getAllUserController = catchAsync(async (req: Request, res: Response, next: NextFunction) => {

    const currentUserId = new mongoose.Types.ObjectId(req?.user?._id);

    const pageNumber: number = parseInt(req?.query?.page as string) || 1;
    const limitValue: number = parseInt(req.query?.limit as string) || 2;
    const skipValue = (pageNumber - 1) * limitValue;

    const matchStage: any = {
        _id: { $ne: currentUserId },
        gender: { $ne: req?.user?.gender },
        isDeleted: { $ne: true },
        role: { $ne: 'admin' },
        blockedUsers: { $nin: [currentUserId] },
        blockedMe: { $nin: [currentUserId] },
    };

    if (req.query.search) {
        matchStage.$or = [
            { name: { $regex: req.query.search, $options: 'i' } },
            { email: { $regex: req.query.search, $options: 'i' } },
        ];
    }

    const pipeline: mongoose.PipelineStage[] = [

        { $match: matchStage },

        // আমি যাকে request পাঠিয়েছি
        {
            $lookup: {
                from: 'requestlists', // ✅ MongoDB auto lowercase করে
                let: { targetUserId: '$_id' },
                pipeline: [
                    {
                        $match: {
                            $expr: {
                                $and: [
                                    { $eq: ['$senderId', currentUserId] },
                                    { $eq: ['$userId', '$$targetUserId'] },
                                ],
                            },
                        },
                    },
                ],
                as: 'sentRequests',
            },
        },

        // যে আমাকে request পাঠিয়েছে
        {
            $lookup: {
                from: 'requestlists',
                let: { targetUserId: '$_id' },
                pipeline: [
                    {
                        $match: {
                            $expr: {
                                $and: [
                                    { $eq: ['$senderId', '$$targetUserId'] },
                                    { $eq: ['$userId', currentUserId] },
                                ],
                            },
                        },
                    },
                ],
                as: 'receivedRequests',
            },
        },

        // relationStatus set করো
        {
            $addFields: {
                action: {
                    $switch: {
                        branches: [
                            {
                                case: { $in: [currentUserId, '$friends'] },
                                then: 'friend',
                            },
                            {
                                case: { $gt: [{ $size: '$sentRequests' }, 0] },
                                then: 'requestSent',
                            },
                            {
                                case: { $gt: [{ $size: '$receivedRequests' }, 0] },
                                then: 'requestReceived',
                            },
                        ],
                        default: 'none',
                    },
                },
            },
        },

        // ✅ $unset — $addFields এর field কখনো হারাবে না
        {
            $unset: [
                'password',
                'transectionId',
                'role',
                'isDeleted',
                'isEmailVerified',
                'isActive',
                'blockedUsers',
                'blockedMe',
                'sentRequests',
                'receivedRequests',
                'fcmToken',
            ],
        },

        // একটাই query তে data + totalCount
        {
            $facet: {
                data: [
                    { $skip: skipValue },
                    { $limit: limitValue },
                ],
                totalCount: [
                    { $count: 'count' },
                ],
            },
        },
    ];

    const result = await userModel.aggregate(pipeline);

    const findingUser = result[0]?.data || [];
    const totalDocument = result[0]?.totalCount[0]?.count || 0;

    if (!findingUser.length) {
        throw new Error('user not found');
    }

    res.status(status.OK).json({
        success: true,
        status: status.OK,
        message: 'all user retrieved successfully',
        data: findingUser,
        meta: {
            totalDocument,
            pageNumber,
            limitValue,
        },
    });
});


export const getDiscoverUserController = catchAsync(async (req: Request, res: Response, next: NextFunction) => {

    const currentUserId = new mongoose.Types.ObjectId(req?.user?._id);

    const pageNumber: number = parseInt(req.query.page as string) || 1;
    const limitValue: number = parseInt(req.query.limit as string) || 10;
    const skipValue = (pageNumber - 1) * limitValue;

    // Excluded IDs — like, dislike, নিজে
    const excludedIds = [
        ...(req.user?.like || []),
        ...(req.user?.dislike || []),
        req.user?._id
    ].map((id: any) => new mongoose.Types.ObjectId(id));

    // ================== Base Match (fallback) ==================
    const baseMatch: any = {
        gender: { $ne: req.user?.gender },
        isDeleted: { $ne: true },
        role: { $ne: 'admin' },
        blockedUsers: { $nin: [currentUserId] },
        blockedMe: { $nin: [currentUserId] },
    };

    // ================== Primary Match (like/dislike excluded) ==================
    const primaryMatch: any = {
        ...baseMatch,
        _id: { $nin: excludedIds },
    };

    // Search filter
    if (req.query.search) {
        const searchRegex = { $regex: req.query.search, $options: 'i' };
        primaryMatch.$or = [{ name: searchRegex }, { email: searchRegex }];
        baseMatch.$or = [{ name: searchRegex }, { email: searchRegex }];
    }

    // Distance filter
    if (req.query.distance) {
        const distance = parseInt(req.query.distance as string);
        if (!isNaN(distance) && req.user?.address?.coordinates) {
            const nearFilter = {
                $near: {
                    $geometry: { type: 'Point', coordinates: req.user.address.coordinates },
                    $maxDistance: distance,
                },
            };
            primaryMatch.address = nearFilter;
            baseMatch.address = nearFilter;
        }
    }

    // Age range filter
    if (req.query.startAgerange && req.query.endAgerange) {
        const startAge = parseInt(req.query.startAgerange as string);
        const endAge = parseInt(req.query.endAgerange as string);
        if (!isNaN(startAge) && !isNaN(endAge)) {
            primaryMatch.age = { $gte: startAge, $lte: endAge };
            baseMatch.age = { $gte: startAge, $lte: endAge };
        }
    }

    // ================== Shared Pipeline Stages ==================
    const sharedStages = (matchStage: any): mongoose.PipelineStage[] => [

        { $match: matchStage },

        // আমি যাকে request পাঠিয়েছি
        {
            $lookup: {
                from: 'requestlists',
                let: { targetUserId: '$_id' },
                pipeline: [
                    {
                        $match: {
                            $expr: {
                                $and: [
                                    { $eq: ['$senderId', currentUserId] },
                                    { $eq: ['$userId', '$$targetUserId'] },
                                ],
                            },
                        },
                    },
                ],
                as: 'sentRequests',
            },
        },

        // যে আমাকে request পাঠিয়েছে
        {
            $lookup: {
                from: 'requestlists',
                let: { targetUserId: '$_id' },
                pipeline: [
                    {
                        $match: {
                            $expr: {
                                $and: [
                                    { $eq: ['$senderId', '$$targetUserId'] },
                                    { $eq: ['$userId', currentUserId] },
                                ],
                            },
                        },
                    },
                ],
                as: 'receivedRequests',
            },
        },

        // action field
        {
            $addFields: {
                action: {
                    $switch: {
                        branches: [
                            {
                                case: { $in: [currentUserId, '$friends'] },
                                then: 'friend',
                            },
                            {
                                case: { $gt: [{ $size: '$sentRequests' }, 0] },
                                then: 'requestSent',
                            },
                            {
                                case: { $gt: [{ $size: '$receivedRequests' }, 0] },
                                then: 'requestReceived',
                            },
                        ],
                        default: 'none',
                    },
                },
            },
        },

        {
            $unset: [
                'password',
                'transectionId',
                'role',
                'isDeleted',
                'isEmailVerified',
                'isActive',
                'blockedUsers',
                'blockedMe',
                'sentRequests',
                'receivedRequests',
                'fcmToken',
            ],
        },

        {
            $facet: {
                data: [{ $skip: skipValue }, { $limit: limitValue }],
                totalCount: [{ $count: 'count' }],
            },
        },
    ];

    // ================== Primary Query ==================
    let result = await userModel.aggregate(sharedStages(primaryMatch));
    let findingUser = result[0]?.data || [];
    let totalDocument = result[0]?.totalCount[0]?.count || 0;

    // ================== Fallback Query (like/dislike বাদ না দিয়ে) ==================
    if (!findingUser.length) {
        result = await userModel.aggregate(sharedStages(baseMatch));
        findingUser = result[0]?.data || [];
        totalDocument = result[0]?.totalCount[0]?.count || 0;
    }

    res.status(status.OK).json({
        success: true,
        status: status.OK,
        message: 'Users retrieved successfully',
        data: findingUser,
        meta: {
            totalDocument,
            pageNumber,
            limitValue,
        },
    });
});

export const getAllUserAdminController = catchAsync(async (req: Request, res: Response, next: NextFunction) => {

    if (req?.user?.role !== 'admin') {
        throw new Error('unuthorized to get all users')
    }


    const queryData: any = {
        isDeleted: { $ne: true },
        _id: { $ne: req?.user?._id }
    };

    const pageNumber: number = parseInt(req?.query?.page as string) || 1
    const limitValue: number = parseInt(req.query?.limit as string) || 2
    const skipValue = (pageNumber - 1) * limitValue


    if (req.query.search) {
        queryData.name = { $regex: req.query.search, $options: 'i' }
        queryData.email = { $regex: req.query.search, $options: 'i' }
    }


    const findingUser = await userModel.find(queryData).skip(skipValue).limit(limitValue).select('-password -transectionId -role -isDeleted -isEmailVerified -isActive')
    const totalDocument = await userModel.find(queryData).countDocuments()

    if (!findingUser) {
        throw new Error('user not found')
    }

    res.status(status.OK).json({
        success: true,
        status: status.OK,
        message: 'all user retrived successfully',
        data: findingUser,
        meta: {
            totalDocument,
            pageNumber: pageNumber,
            limitValue: limitValue
        }
    })

})




export const blockUserController = catchAsync(async (req: Request, res: Response, next: NextFunction) => {

    const session = await mongoose.startSession();

    try {
        session.startTransaction();


        const blockingUser = await userModel.findByIdAndUpdate(
            req?.user?._id,
            { $addToSet: { blockedUsers: req.body.userId }, $pull: { friends: req.body.userId } },
            { new: true, runValidators: true, context: 'query', session }
        );

        if (!blockingUser) {
            throw new Error('Failed to block user');
        }


        const updateUserBlockedMe = await userModel.findByIdAndUpdate(
            req?.body?.userId,
            { $addToSet: { blockedMe: req?.user?._id }, $pull: { friends: req?.user?._id } },
            { new: true, runValidators: true, context: 'query', session }
        );

        if (!updateUserBlockedMe) {
            throw new Error('Failed to update blocked user');
        }


        await session.commitTransaction();
        await session.endSession()

        res.status(status.OK).json({
            success: true,
            status: status.OK,
            message: 'User blocked successfully',
            data: blockingUser
        });

    } catch (error) {

        await session.abortTransaction();
        await session.endSession();
        throw error;
    }
});

export const getBlockUserController = catchAsync(async (req: Request, res: Response, next: NextFunction) => {

    const findingUser = await userModel.findById(req?.user?._id).populate('blockedUsers', 'name email profileImage').select('blockedUsers')
    if (!findingUser) {
        throw new Error('user not found')
    }
    res.status(status.OK).json({
        success: true,
        status: status.OK,
        message: 'blocked users retrived successfully',
        data: findingUser?.blockedUsers
    })
});

export const unblockUserController = catchAsync(async (req: Request, res: Response, next: NextFunction) => {

    const session = await mongoose.startSession();

    try {
        session.startTransaction();


        const unblockingUser = await userModel.findByIdAndUpdate(
            req?.user?._id,
            { $pull: { blockedUsers: req.body.userId } },
            { new: true, runValidators: true, context: 'query', session }
        );

        if (!unblockingUser) {
            throw new Error('Failed to unblock user');
        }


        const updateUserBlockedMe = await userModel.findByIdAndUpdate(
            req?.body?.userId,
            { $pull: { blockedMe: req?.user?._id } },
            { new: true, runValidators: true, context: 'query', session }
        );

        if (!updateUserBlockedMe) {
            throw new Error('Failed to unblock user');
        }


        await session.commitTransaction();
        await session.endSession()

        res.status(status.OK).json({
            success: true,
            status: status.OK,
            message: 'User unblocked successfully',
            data: unblockingUser
        });

    } catch (error) {

        await session.abortTransaction();
        await session.endSession();
        throw error;
    }
});




export const removeSaveduserController = catchAsync(async (req: Request, res: Response, next: NextFunction) => {

    const savedUser = await userModel.findByIdAndUpdate(
        req?.user?._id,
        { $pull: { savedUser: req.body.userId } },
        { new: true, runValidators: true, context: 'query' }
    );
    if (!savedUser) {
        throw new Error('faild to saved user')
    }

    res.status(status.OK).json({
        success: true,
        status: status.OK,
        message: 'remove from favoruite successfully',
        data: savedUser
    })

})

export const saveduserController = catchAsync(async (req: Request, res: Response, next: NextFunction) => {

    const echeckExisting = await userModel.findOne({ savedUser: { $in: [req.body.userId] } }).select('-password -transectionId -role -isDeleted -isEmailVerified -isActive')
    if (echeckExisting) {
        throw new Error('user already saved')
    }

    const savedUser = await userModel.findByIdAndUpdate(req?.user?._id, { $push: { savedUser: req.body.userId } }, { new: true, runValidators: true, context: 'query' })
    if (!savedUser) {
        throw new Error('faild to saved user')
    }

    res.status(status.OK).json({
        success: true,
        status: status.OK,
        message: 'Saved successfully',
        data: savedUser
    })


})

export const getSavedUserController = catchAsync(async (req: Request, res: Response, next: NextFunction) => {

    const savedUser = await userModel.findById(req?.user?._id).populate('savedUser').select('savedUser')

    res.status(status.OK).json({
        success: true,
        status: status.OK,
        message: 'user Saved successfully',
        data: savedUser
    })

})




export const matchUserController = catchAsync(async (req: Request, res: Response, next: NextFunction) => {

    const myInformation = req?.user

    const findingUser = await userModel.find({
        isDeleted: { $ne: true },
        blockedUsers: { $nin: [myInformation?._id] },
        blockedMe: { $nin: [myInformation?._id] },
        gender: { $ne: myInformation?.gender },
        age: { $lte: myInformation?.age }, //will do modify later for better matching
        orientation: myInformation?.orientation,
        relationshipStatus: myInformation?.relationshipStatus,
    }).select('-password -transectionId -role -isDeleted -isEmailVerified -isActive')

    if (!findingUser) {
        throw new Error('user not found')
    }

    res.status(status.OK).json({
        success: true,
        status: status.OK,
        message: 'all user retrived successfully',
        data: findingUser
    })


})





export const getAllFriendsController = catchAsync(async (req: Request, res: Response, next: NextFunction) => {

    const findingUser = await userModel.findById(req?.user?._id).populate('friends', 'name email profileImage').select('friends')
    if (!findingUser) {
        throw new Error('user not found')
    }
    res.status(status.OK).json({
        success: true,
        status: status.OK,
        message: 'friends retrived successfully',
        data: findingUser?.friends
    })
})

export const unfriendController = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
    const session = await mongoose.startSession();

    try {
        session.startTransaction();

        const userId = req.user._id;
        const friendId = req.body.userId?.trim();

        if (!friendId) {
            throw new Error('Friend ID is required');
        }

        const myAccount = await userModel.findById(userId).session(session);
        if (!myAccount) {
            throw new Error('User not found');
        }

        myAccount.friends = myAccount.friends.filter((id) => id.toString() !== friendId);
        await myAccount.save({ session });



        const friendAccount = await userModel.findById(friendId).session(session);
        if (!friendAccount) {
            throw new Error('Friend not found');
        }

        friendAccount.friends = friendAccount.friends.filter((id) => id.toString() !== userId.toString());
        await friendAccount.save({ session });


        const updatedUser = await userModel.findById(userId).populate('friends', 'name email profileImage').select('friends').session(session);

        await session.commitTransaction();

        res.status(status.OK).json({
            success: true,
            status: status.OK,
            message: 'Unfriend successfully',
            data: updatedUser?.friends || []
        });

    } catch (error) {
        await session.abortTransaction();
        throw error;
    } finally {
        await session.endSession();
    }
});

export const deleteUserController = catchAsync(async (req: Request, res: Response, next: NextFunction) => {

    if (req?.user?.role !== 'admin') {
        throw new Error('unauthorized access')
    }

    const findingUser = await userModel.findByIdAndUpdate(req?.params?.id, { isDeleted: true }, { new: true, runValidators: true, context: 'query' })
    if (!findingUser) {
        throw new Error('faild to deleted user')
    }

    res.status(status.OK).json({
        success: true,
        status: status.OK,
        message: 'user deleted successfully',
        data: findingUser
    })

})



export const subscriptionController = catchAsync(async (req: Request, res: Response, next: NextFunction) => {

    const subscription = await subscriptionModel.findOne({ plan_key: req.body?.plan_key });
    if (!subscription) {
        throw new Error('subscription plan not found')
    }


    const value: Partial<Tuser> = {
        expiredAt: new Date(Date.now() + (subscription?.duration as number) * 24 * 60 * 60 * 1000),
        rings: subscription?.rings,
        flowers: subscription?.flowers,
        subscriptionStatus: 'active',
        planType: subscription?.plan,
        ...req.body
    }

    const findingUser = await userModel.findByIdAndUpdate(req?.user?._id, value, { new: true, runValidators: true, context: 'query' });

    if (!findingUser) {
        throw new Error('faild to updated user')
    }

    const purchessData: Tpurchess = {
        purchessType: 'subscription',
        amount: subscription.price,
        userId: req?.user?._id,
        transectionId: req.body.transectionId || null,
        isDeleted: false
    }
    const recordingPurchessSubcription = await purchesModel.create(purchessData)
    if (!recordingPurchessSubcription) {
        throw new Error('faild to create purcess record')
    }
    res.status(status.OK).json({
        success: true,
        status: status.OK,
        message: 'subscription purchess successfully',
        data: findingUser
    })

})


export const getUserSubscriptionDataController = catchAsync(async (req: Request, res: Response, next: NextFunction) => {

    const findingUser = await userModel.findById(req?.user?._id).select('subscriptionStatus expiredAt planType').lean()
    if (!findingUser) {
        throw new Error('faild to find user')
    }

    const now = new Date();
    const expiredDate = new Date(findingUser?.expiredAt as Date);

    // difference in milliseconds
   const diff: number = expiredDate.getTime() - now.getTime();
 

    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);




    res.status(status.OK).json({
        success: true,
        status: status.OK,
        message: 'my subscription data retrived successfully',
        data: {...findingUser, dayLeft: days, isExpired: diff <= 0 }
    })

})


export const dashboardRetentionController = catchAsync(async (req: Request, res: Response, next: NextFunction) => {

    const totalUserCount = await userModel.find({ isDeleted: { $ne: true } }).countDocuments()

    const totalAmount = await purchesModel.aggregate([
        { $match: { isDeleted: { $ne: true } } },
        { $group: { _id: null, total: { $sum: "$amount" } } }
    ]);
    const total = totalAmount[0]?.total


    const docs = await purchesModel.find({
        isDeleted: { $ne: true },
        createdAt: {
            $gte: new Date(`${req?.query?.year}-01-01T00:00:00Z`),
            $lt: new Date(`${parseInt(req?.query?.year as string) + 1}-01-01T00:00:00Z`)
        }
    });


    const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const monthlyEarnings = monthNames.map(m => ({ month: m, earning: 0 }));

    docs.forEach((doc: any) => {
        const monthIndex = new Date(doc.createdAt).getMonth();
        monthlyEarnings[monthIndex].earning += doc.amount;
    });

    res.status(status.OK).json({
        success: true,
        status: status.OK,
        message: 'dashboard retention successfully',
        data: monthlyEarnings,
        retention: {
            totalUserCount,
            toatEarning: total
        }
    })

})





export const likeUserController = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
    const session = await mongoose.startSession();


    try {
        session.startTransaction();


        const updateLikeFiled = await userModel.findByIdAndUpdate(req?.user?._id, { $addToSet: { like: req?.body?.userId } }, { new: true, runValidators: true, context: 'query', session })

        const updateLikeMeFiled = await userModel.findByIdAndUpdate(req?.body?.userId, { $addToSet: { likedMe: req?.user?._id } }, { new: true, runValidators: true, context: 'query', session })


        await session.commitTransaction();
        session.endSession();

        res.status(status.OK).json({
            success: true,
            status: status.OK,
            message: 'User liked successfully',
            data: { updateLikeMeFiled, updateLikeFiled },
        });

    } catch (err: any) {
        next(err)
    }

})

export const dislikeUserController = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
    const session = await mongoose.startSession();


    try {
        session.startTransaction();


        const updateLikeFiled = await userModel.findByIdAndUpdate(req?.user?._id, { $addToSet: { dislike: req?.body?.userId } }, { new: true, runValidators: true, context: 'query', session })

        const updateLikeMeFiled = await userModel.findByIdAndUpdate(req?.body?.userId, { $addToSet: { dislikedMe: req?.user?._id } }, { new: true, runValidators: true, context: 'query', session })


        await session.commitTransaction();
        session.endSession();

        res.status(status.OK).json({
            success: true,
            status: status.OK,
            message: 'User liked successfully',
            data: { updateLikeMeFiled, updateLikeFiled },
        });

    } catch (err: any) {
        next(err)
    }

})









export const multipleImageUploadController: RequestHandler = catchAsync(async (req: Request, res: Response, next: NextFunction) => {

    if (!req.files || Object.keys(req.files).length === 0) {
        throw new Error('please provide an image')
    }

    const imageNamePrefix = `${req?.user?.name}_${Math.random().toString().split('.')[1]}`;
    const Imagefiles = Array.isArray(req?.files) ? (req.files as Express.Multer.File[]) : (req?.files as { [fieldname: string]: Express.Multer.File[] })?.images || [];


    const imageUrls = await Promise.all(
        Imagefiles.map(async (file) => {
            const result = await uploadImage(file?.path, `${imageNamePrefix}`);
            return result.secure_url;
        })
    );


    res.status(status.OK).json({
        success: true,
        status: status.OK,
        message: 'image uploaded successfully',
        data: imageUrls
    })
});

export const singleImageUploadController: RequestHandler = catchAsync(async (req: Request, res: Response, next: NextFunction) => {

    if (!req.file?.path) {
        throw new Error('please provide an image')
    }

    const imageNamePrefix = `${req?.user?.name}_${Math.random().toString().split('.')[1]}`;
    const imagePath = req.file.path

    const result = await uploadImage(imagePath, `${imageNamePrefix}`);

    res.status(status.OK).json({
        success: true,
        status: status.OK,
        message: 'image uploaded successfully',
        data: result.secure_url
    })
});














// export const singleImageUploadController: RequestHandler = catchAsync(async (req: Request, res: Response, next: NextFunction) => {

//     if (!req.file) {
//         throw new Error('please provide an image')
//     }

//     const uploaded = await uploadImage(req.file?.path as string, 'profile_images')
//     if (!uploaded) {
//         throw new Error('faild to upload image')
//     }

//     res.status(status.OK).json({
//         success: true,
//         status: status.OK,
//         message: 'image uploaded successfully',
//         data: uploaded?.secure_url
//     })
// })

