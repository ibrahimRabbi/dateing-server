"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.singleImageUploadController = exports.multipleImageUploadController = exports.dislikeUserController = exports.likeUserController = exports.dashboardRetentionController = exports.getUserSubscriptionDataController = exports.subscriptionController = exports.deleteUserController = exports.unfriendController = exports.getAllFriendsController = exports.matchUserController = exports.getSavedUserController = exports.saveduserController = exports.removeSaveduserController = exports.unblockUserController = exports.getBlockUserController = exports.blockUserController = exports.getAllUserAdminController = exports.getDiscoverUserController = exports.getAllUserController = exports.getSingleUserController = exports.signUpOtpController = exports.createUserController = void 0;
const user_services_1 = require("./user.services");
const http_status_1 = __importDefault(require("http-status"));
const catchAsync_1 = require("../../helper/catchAsync");
const user_model_1 = __importDefault(require("./user.model"));
const subs_model_1 = __importDefault(require("../subscription/subs.model"));
const imageUploader_1 = require("../../helper/imageUploader");
const mongoose_1 = __importDefault(require("mongoose"));
const purches_model_1 = __importDefault(require("../purches/purches.model"));
exports.createUserController = (0, catchAsync_1.catchAsync)((req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    const createUser = yield (0, user_services_1.createUserServices)(req === null || req === void 0 ? void 0 : req.body);
    if (!createUser) {
        throw new Error('faild to create user');
    }
    res.status(http_status_1.default.OK).json({
        success: true,
        status: http_status_1.default.OK,
        message: 'has been sent verification code to your email',
        verificationToken: createUser
    });
}));
exports.signUpOtpController = (0, catchAsync_1.catchAsync)((req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    const createUser = yield (0, user_services_1.signUpOtpServices)(req);
    if (!createUser) {
        throw new Error('faild to create user');
    }
    res.status(http_status_1.default.OK).json(Object.assign({ success: true, status: http_status_1.default.OK, message: 'user created successfully' }, createUser));
}));
exports.getSingleUserController = (0, catchAsync_1.catchAsync)((req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    const findingUser = yield user_model_1.default.findById((_a = req === null || req === void 0 ? void 0 : req.params) === null || _a === void 0 ? void 0 : _a.id).populate('likedMe', 'name email profileImage').populate('like', 'name email profileImage').select('-password');
    if (!findingUser) {
        throw new Error('user not found');
    }
    res.status(http_status_1.default.OK).json({
        success: true,
        status: http_status_1.default.OK,
        message: 'user retrived successfully',
        data: findingUser
    });
}));
exports.getAllUserController = (0, catchAsync_1.catchAsync)((req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    var _a, _b, _c, _d, _e, _f, _g;
    const currentUserId = new mongoose_1.default.Types.ObjectId((_a = req === null || req === void 0 ? void 0 : req.user) === null || _a === void 0 ? void 0 : _a._id);
    const pageNumber = parseInt((_b = req === null || req === void 0 ? void 0 : req.query) === null || _b === void 0 ? void 0 : _b.page) || 1;
    const limitValue = parseInt((_c = req.query) === null || _c === void 0 ? void 0 : _c.limit) || 2;
    const skipValue = (pageNumber - 1) * limitValue;
    const matchStage = {
        _id: { $ne: currentUserId },
        gender: { $ne: (_d = req === null || req === void 0 ? void 0 : req.user) === null || _d === void 0 ? void 0 : _d.gender },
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
    const pipeline = [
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
    const result = yield user_model_1.default.aggregate(pipeline);
    const findingUser = ((_e = result[0]) === null || _e === void 0 ? void 0 : _e.data) || [];
    const totalDocument = ((_g = (_f = result[0]) === null || _f === void 0 ? void 0 : _f.totalCount[0]) === null || _g === void 0 ? void 0 : _g.count) || 0;
    if (!findingUser.length) {
        throw new Error('user not found');
    }
    res.status(http_status_1.default.OK).json({
        success: true,
        status: http_status_1.default.OK,
        message: 'all user retrieved successfully',
        data: findingUser,
        meta: {
            totalDocument,
            pageNumber,
            limitValue,
        },
    });
}));
exports.getDiscoverUserController = (0, catchAsync_1.catchAsync)((req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    var _a, _b, _c, _d, _e, _f, _g, _h, _j, _k, _l, _m, _o;
    const currentUserId = new mongoose_1.default.Types.ObjectId((_a = req === null || req === void 0 ? void 0 : req.user) === null || _a === void 0 ? void 0 : _a._id);
    const pageNumber = parseInt(req.query.page) || 1;
    const limitValue = parseInt(req.query.limit) || 10;
    const skipValue = (pageNumber - 1) * limitValue;
    // Excluded IDs — like, dislike, নিজে
    const excludedIds = [
        ...(((_b = req.user) === null || _b === void 0 ? void 0 : _b.like) || []),
        ...(((_c = req.user) === null || _c === void 0 ? void 0 : _c.dislike) || []),
        (_d = req.user) === null || _d === void 0 ? void 0 : _d._id
    ].map((id) => new mongoose_1.default.Types.ObjectId(id));
    // ================== Base Match (fallback) ==================
    const baseMatch = {
        gender: { $ne: (_e = req.user) === null || _e === void 0 ? void 0 : _e.gender },
        isDeleted: { $ne: true },
        role: { $ne: 'admin' },
        blockedUsers: { $nin: [currentUserId] },
        blockedMe: { $nin: [currentUserId] },
    };
    // ================== Primary Match (like/dislike excluded) ==================
    const primaryMatch = Object.assign(Object.assign({}, baseMatch), { _id: { $nin: excludedIds } });
    // Search filter
    if (req.query.search) {
        const searchRegex = { $regex: req.query.search, $options: 'i' };
        primaryMatch.$or = [{ name: searchRegex }, { email: searchRegex }];
        baseMatch.$or = [{ name: searchRegex }, { email: searchRegex }];
    }
    // Distance filter
    if (req.query.distance) {
        const distance = parseInt(req.query.distance);
        if (!isNaN(distance) && ((_g = (_f = req.user) === null || _f === void 0 ? void 0 : _f.address) === null || _g === void 0 ? void 0 : _g.coordinates)) {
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
        const startAge = parseInt(req.query.startAgerange);
        const endAge = parseInt(req.query.endAgerange);
        if (!isNaN(startAge) && !isNaN(endAge)) {
            primaryMatch.age = { $gte: startAge, $lte: endAge };
            baseMatch.age = { $gte: startAge, $lte: endAge };
        }
    }
    // ================== Shared Pipeline Stages ==================
    const sharedStages = (matchStage) => [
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
    let result = yield user_model_1.default.aggregate(sharedStages(primaryMatch));
    let findingUser = ((_h = result[0]) === null || _h === void 0 ? void 0 : _h.data) || [];
    let totalDocument = ((_k = (_j = result[0]) === null || _j === void 0 ? void 0 : _j.totalCount[0]) === null || _k === void 0 ? void 0 : _k.count) || 0;
    // ================== Fallback Query (like/dislike বাদ না দিয়ে) ==================
    if (!findingUser.length) {
        result = yield user_model_1.default.aggregate(sharedStages(baseMatch));
        findingUser = ((_l = result[0]) === null || _l === void 0 ? void 0 : _l.data) || [];
        totalDocument = ((_o = (_m = result[0]) === null || _m === void 0 ? void 0 : _m.totalCount[0]) === null || _o === void 0 ? void 0 : _o.count) || 0;
    }
    res.status(http_status_1.default.OK).json({
        success: true,
        status: http_status_1.default.OK,
        message: 'Users retrieved successfully',
        data: findingUser,
        meta: {
            totalDocument,
            pageNumber,
            limitValue,
        },
    });
}));
exports.getAllUserAdminController = (0, catchAsync_1.catchAsync)((req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    var _a, _b, _c, _d;
    if (((_a = req === null || req === void 0 ? void 0 : req.user) === null || _a === void 0 ? void 0 : _a.role) !== 'admin') {
        throw new Error('unuthorized to get all users');
    }
    const queryData = {
        isDeleted: { $ne: true },
        _id: { $ne: (_b = req === null || req === void 0 ? void 0 : req.user) === null || _b === void 0 ? void 0 : _b._id }
    };
    const pageNumber = parseInt((_c = req === null || req === void 0 ? void 0 : req.query) === null || _c === void 0 ? void 0 : _c.page) || 1;
    const limitValue = parseInt((_d = req.query) === null || _d === void 0 ? void 0 : _d.limit) || 2;
    const skipValue = (pageNumber - 1) * limitValue;
    if (req.query.search) {
        queryData.name = { $regex: req.query.search, $options: 'i' };
        queryData.email = { $regex: req.query.search, $options: 'i' };
    }
    const findingUser = yield user_model_1.default.find(queryData).skip(skipValue).limit(limitValue).select('-password -transectionId -role -isDeleted -isEmailVerified -isActive');
    const totalDocument = yield user_model_1.default.find(queryData).countDocuments();
    if (!findingUser) {
        throw new Error('user not found');
    }
    res.status(http_status_1.default.OK).json({
        success: true,
        status: http_status_1.default.OK,
        message: 'all user retrived successfully',
        data: findingUser,
        meta: {
            totalDocument,
            pageNumber: pageNumber,
            limitValue: limitValue
        }
    });
}));
exports.blockUserController = (0, catchAsync_1.catchAsync)((req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    var _a, _b, _c, _d;
    const session = yield mongoose_1.default.startSession();
    try {
        session.startTransaction();
        const blockingUser = yield user_model_1.default.findByIdAndUpdate((_a = req === null || req === void 0 ? void 0 : req.user) === null || _a === void 0 ? void 0 : _a._id, { $addToSet: { blockedUsers: req.body.userId }, $pull: { friends: req.body.userId } }, { new: true, runValidators: true, context: 'query', session });
        if (!blockingUser) {
            throw new Error('Failed to block user');
        }
        const updateUserBlockedMe = yield user_model_1.default.findByIdAndUpdate((_b = req === null || req === void 0 ? void 0 : req.body) === null || _b === void 0 ? void 0 : _b.userId, { $addToSet: { blockedMe: (_c = req === null || req === void 0 ? void 0 : req.user) === null || _c === void 0 ? void 0 : _c._id }, $pull: { friends: (_d = req === null || req === void 0 ? void 0 : req.user) === null || _d === void 0 ? void 0 : _d._id } }, { new: true, runValidators: true, context: 'query', session });
        if (!updateUserBlockedMe) {
            throw new Error('Failed to update blocked user');
        }
        yield session.commitTransaction();
        yield session.endSession();
        res.status(http_status_1.default.OK).json({
            success: true,
            status: http_status_1.default.OK,
            message: 'User blocked successfully',
            data: blockingUser
        });
    }
    catch (error) {
        yield session.abortTransaction();
        yield session.endSession();
        throw error;
    }
}));
exports.getBlockUserController = (0, catchAsync_1.catchAsync)((req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    const findingUser = yield user_model_1.default.findById((_a = req === null || req === void 0 ? void 0 : req.user) === null || _a === void 0 ? void 0 : _a._id).populate('blockedUsers', 'name email profileImage').select('blockedUsers');
    if (!findingUser) {
        throw new Error('user not found');
    }
    res.status(http_status_1.default.OK).json({
        success: true,
        status: http_status_1.default.OK,
        message: 'blocked users retrived successfully',
        data: findingUser === null || findingUser === void 0 ? void 0 : findingUser.blockedUsers
    });
}));
exports.unblockUserController = (0, catchAsync_1.catchAsync)((req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    var _a, _b, _c;
    const session = yield mongoose_1.default.startSession();
    try {
        session.startTransaction();
        const unblockingUser = yield user_model_1.default.findByIdAndUpdate((_a = req === null || req === void 0 ? void 0 : req.user) === null || _a === void 0 ? void 0 : _a._id, { $pull: { blockedUsers: req.body.userId } }, { new: true, runValidators: true, context: 'query', session });
        if (!unblockingUser) {
            throw new Error('Failed to unblock user');
        }
        const updateUserBlockedMe = yield user_model_1.default.findByIdAndUpdate((_b = req === null || req === void 0 ? void 0 : req.body) === null || _b === void 0 ? void 0 : _b.userId, { $pull: { blockedMe: (_c = req === null || req === void 0 ? void 0 : req.user) === null || _c === void 0 ? void 0 : _c._id } }, { new: true, runValidators: true, context: 'query', session });
        if (!updateUserBlockedMe) {
            throw new Error('Failed to unblock user');
        }
        yield session.commitTransaction();
        yield session.endSession();
        res.status(http_status_1.default.OK).json({
            success: true,
            status: http_status_1.default.OK,
            message: 'User unblocked successfully',
            data: unblockingUser
        });
    }
    catch (error) {
        yield session.abortTransaction();
        yield session.endSession();
        throw error;
    }
}));
exports.removeSaveduserController = (0, catchAsync_1.catchAsync)((req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    const savedUser = yield user_model_1.default.findByIdAndUpdate((_a = req === null || req === void 0 ? void 0 : req.user) === null || _a === void 0 ? void 0 : _a._id, { $pull: { savedUser: req.body.userId } }, { new: true, runValidators: true, context: 'query' });
    if (!savedUser) {
        throw new Error('faild to saved user');
    }
    res.status(http_status_1.default.OK).json({
        success: true,
        status: http_status_1.default.OK,
        message: 'remove from favoruite successfully',
        data: savedUser
    });
}));
exports.saveduserController = (0, catchAsync_1.catchAsync)((req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    const echeckExisting = yield user_model_1.default.findOne({ savedUser: { $in: [req.body.userId] } }).select('-password -transectionId -role -isDeleted -isEmailVerified -isActive');
    if (echeckExisting) {
        throw new Error('user already saved');
    }
    const savedUser = yield user_model_1.default.findByIdAndUpdate((_a = req === null || req === void 0 ? void 0 : req.user) === null || _a === void 0 ? void 0 : _a._id, { $push: { savedUser: req.body.userId } }, { new: true, runValidators: true, context: 'query' });
    if (!savedUser) {
        throw new Error('faild to saved user');
    }
    res.status(http_status_1.default.OK).json({
        success: true,
        status: http_status_1.default.OK,
        message: 'Saved successfully',
        data: savedUser
    });
}));
exports.getSavedUserController = (0, catchAsync_1.catchAsync)((req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    const savedUser = yield user_model_1.default.findById((_a = req === null || req === void 0 ? void 0 : req.user) === null || _a === void 0 ? void 0 : _a._id).populate('savedUser').select('savedUser');
    res.status(http_status_1.default.OK).json({
        success: true,
        status: http_status_1.default.OK,
        message: 'user Saved successfully',
        data: savedUser
    });
}));
exports.matchUserController = (0, catchAsync_1.catchAsync)((req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    const myInformation = req === null || req === void 0 ? void 0 : req.user;
    const findingUser = yield user_model_1.default.find({
        isDeleted: { $ne: true },
        blockedUsers: { $nin: [myInformation === null || myInformation === void 0 ? void 0 : myInformation._id] },
        blockedMe: { $nin: [myInformation === null || myInformation === void 0 ? void 0 : myInformation._id] },
        gender: { $ne: myInformation === null || myInformation === void 0 ? void 0 : myInformation.gender },
        age: { $lte: myInformation === null || myInformation === void 0 ? void 0 : myInformation.age }, //will do modify later for better matching
        orientation: myInformation === null || myInformation === void 0 ? void 0 : myInformation.orientation,
        relationshipStatus: myInformation === null || myInformation === void 0 ? void 0 : myInformation.relationshipStatus,
    }).select('-password -transectionId -role -isDeleted -isEmailVerified -isActive');
    if (!findingUser) {
        throw new Error('user not found');
    }
    res.status(http_status_1.default.OK).json({
        success: true,
        status: http_status_1.default.OK,
        message: 'all user retrived successfully',
        data: findingUser
    });
}));
exports.getAllFriendsController = (0, catchAsync_1.catchAsync)((req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    const findingUser = yield user_model_1.default.findById((_a = req === null || req === void 0 ? void 0 : req.user) === null || _a === void 0 ? void 0 : _a._id).populate('friends', 'name email profileImage').select('friends');
    if (!findingUser) {
        throw new Error('user not found');
    }
    res.status(http_status_1.default.OK).json({
        success: true,
        status: http_status_1.default.OK,
        message: 'friends retrived successfully',
        data: findingUser === null || findingUser === void 0 ? void 0 : findingUser.friends
    });
}));
exports.unfriendController = (0, catchAsync_1.catchAsync)((req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    const session = yield mongoose_1.default.startSession();
    try {
        session.startTransaction();
        const userId = req.user._id;
        const friendId = (_a = req.body.userId) === null || _a === void 0 ? void 0 : _a.trim();
        if (!friendId) {
            throw new Error('Friend ID is required');
        }
        const myAccount = yield user_model_1.default.findById(userId).session(session);
        if (!myAccount) {
            throw new Error('User not found');
        }
        myAccount.friends = myAccount.friends.filter((id) => id.toString() !== friendId);
        yield myAccount.save({ session });
        const friendAccount = yield user_model_1.default.findById(friendId).session(session);
        if (!friendAccount) {
            throw new Error('Friend not found');
        }
        friendAccount.friends = friendAccount.friends.filter((id) => id.toString() !== userId.toString());
        yield friendAccount.save({ session });
        const updatedUser = yield user_model_1.default.findById(userId).populate('friends', 'name email profileImage').select('friends').session(session);
        yield session.commitTransaction();
        res.status(http_status_1.default.OK).json({
            success: true,
            status: http_status_1.default.OK,
            message: 'Unfriend successfully',
            data: (updatedUser === null || updatedUser === void 0 ? void 0 : updatedUser.friends) || []
        });
    }
    catch (error) {
        yield session.abortTransaction();
        throw error;
    }
    finally {
        yield session.endSession();
    }
}));
exports.deleteUserController = (0, catchAsync_1.catchAsync)((req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    var _a, _b;
    if (((_a = req === null || req === void 0 ? void 0 : req.user) === null || _a === void 0 ? void 0 : _a.role) !== 'admin') {
        throw new Error('unauthorized access');
    }
    const findingUser = yield user_model_1.default.findByIdAndUpdate((_b = req === null || req === void 0 ? void 0 : req.params) === null || _b === void 0 ? void 0 : _b.id, { isDeleted: true }, { new: true, runValidators: true, context: 'query' });
    if (!findingUser) {
        throw new Error('faild to deleted user');
    }
    res.status(http_status_1.default.OK).json({
        success: true,
        status: http_status_1.default.OK,
        message: 'user deleted successfully',
        data: findingUser
    });
}));
exports.subscriptionController = (0, catchAsync_1.catchAsync)((req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    var _a, _b, _c;
    const subscription = yield subs_model_1.default.findOne({ plan_key: (_a = req.body) === null || _a === void 0 ? void 0 : _a.plan_key });
    if (!subscription) {
        throw new Error('subscription plan not found');
    }
    const value = Object.assign({ expiredAt: new Date(Date.now() + (subscription === null || subscription === void 0 ? void 0 : subscription.duration) * 24 * 60 * 60 * 1000), rings: subscription === null || subscription === void 0 ? void 0 : subscription.rings, flowers: subscription === null || subscription === void 0 ? void 0 : subscription.flowers, subscriptionStatus: 'active', planType: subscription === null || subscription === void 0 ? void 0 : subscription.plan }, req.body);
    const findingUser = yield user_model_1.default.findByIdAndUpdate((_b = req === null || req === void 0 ? void 0 : req.user) === null || _b === void 0 ? void 0 : _b._id, value, { new: true, runValidators: true, context: 'query' });
    if (!findingUser) {
        throw new Error('faild to updated user');
    }
    const purchessData = {
        purchessType: 'subscription',
        amount: subscription.price,
        userId: (_c = req === null || req === void 0 ? void 0 : req.user) === null || _c === void 0 ? void 0 : _c._id,
        transectionId: req.body.transectionId || null,
        isDeleted: false
    };
    const recordingPurchessSubcription = yield purches_model_1.default.create(purchessData);
    if (!recordingPurchessSubcription) {
        throw new Error('faild to create purcess record');
    }
    res.status(http_status_1.default.OK).json({
        success: true,
        status: http_status_1.default.OK,
        message: 'subscription purchess successfully',
        data: findingUser
    });
}));
exports.getUserSubscriptionDataController = (0, catchAsync_1.catchAsync)((req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    const findingUser = yield user_model_1.default.findById((_a = req === null || req === void 0 ? void 0 : req.user) === null || _a === void 0 ? void 0 : _a._id).select('subscriptionStatus expiredAt planType').lean();
    if (!findingUser) {
        throw new Error('faild to find user');
    }
    const now = new Date();
    const expiredDate = new Date(findingUser === null || findingUser === void 0 ? void 0 : findingUser.expiredAt);
    // difference in milliseconds
    const diff = expiredDate.getTime() - now.getTime();
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
    res.status(http_status_1.default.OK).json({
        success: true,
        status: http_status_1.default.OK,
        message: 'my subscription data retrived successfully',
        data: Object.assign(Object.assign({}, findingUser), { dayLeft: days, isExpired: diff <= 0 })
    });
}));
exports.dashboardRetentionController = (0, catchAsync_1.catchAsync)((req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    var _a, _b, _c;
    const totalUserCount = yield user_model_1.default.find({ isDeleted: { $ne: true } }).countDocuments();
    const totalAmount = yield purches_model_1.default.aggregate([
        { $match: { isDeleted: { $ne: true } } },
        { $group: { _id: null, total: { $sum: "$amount" } } }
    ]);
    const total = (_a = totalAmount[0]) === null || _a === void 0 ? void 0 : _a.total;
    const docs = yield purches_model_1.default.find({
        isDeleted: { $ne: true },
        createdAt: {
            $gte: new Date(`${(_b = req === null || req === void 0 ? void 0 : req.query) === null || _b === void 0 ? void 0 : _b.year}-01-01T00:00:00Z`),
            $lt: new Date(`${parseInt((_c = req === null || req === void 0 ? void 0 : req.query) === null || _c === void 0 ? void 0 : _c.year) + 1}-01-01T00:00:00Z`)
        }
    });
    const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const monthlyEarnings = monthNames.map(m => ({ month: m, earning: 0 }));
    docs.forEach((doc) => {
        const monthIndex = new Date(doc.createdAt).getMonth();
        monthlyEarnings[monthIndex].earning += doc.amount;
    });
    res.status(http_status_1.default.OK).json({
        success: true,
        status: http_status_1.default.OK,
        message: 'dashboard retention successfully',
        data: monthlyEarnings,
        retention: {
            totalUserCount,
            toatEarning: total
        }
    });
}));
exports.likeUserController = (0, catchAsync_1.catchAsync)((req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    var _a, _b, _c, _d;
    const session = yield mongoose_1.default.startSession();
    try {
        session.startTransaction();
        const updateLikeFiled = yield user_model_1.default.findByIdAndUpdate((_a = req === null || req === void 0 ? void 0 : req.user) === null || _a === void 0 ? void 0 : _a._id, { $addToSet: { like: (_b = req === null || req === void 0 ? void 0 : req.body) === null || _b === void 0 ? void 0 : _b.userId } }, { new: true, runValidators: true, context: 'query', session });
        const updateLikeMeFiled = yield user_model_1.default.findByIdAndUpdate((_c = req === null || req === void 0 ? void 0 : req.body) === null || _c === void 0 ? void 0 : _c.userId, { $addToSet: { likedMe: (_d = req === null || req === void 0 ? void 0 : req.user) === null || _d === void 0 ? void 0 : _d._id } }, { new: true, runValidators: true, context: 'query', session });
        yield session.commitTransaction();
        session.endSession();
        res.status(http_status_1.default.OK).json({
            success: true,
            status: http_status_1.default.OK,
            message: 'User liked successfully',
            data: { updateLikeMeFiled, updateLikeFiled },
        });
    }
    catch (err) {
        next(err);
    }
}));
exports.dislikeUserController = (0, catchAsync_1.catchAsync)((req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    var _a, _b, _c, _d;
    const session = yield mongoose_1.default.startSession();
    try {
        session.startTransaction();
        const updateLikeFiled = yield user_model_1.default.findByIdAndUpdate((_a = req === null || req === void 0 ? void 0 : req.user) === null || _a === void 0 ? void 0 : _a._id, { $addToSet: { dislike: (_b = req === null || req === void 0 ? void 0 : req.body) === null || _b === void 0 ? void 0 : _b.userId } }, { new: true, runValidators: true, context: 'query', session });
        const updateLikeMeFiled = yield user_model_1.default.findByIdAndUpdate((_c = req === null || req === void 0 ? void 0 : req.body) === null || _c === void 0 ? void 0 : _c.userId, { $addToSet: { dislikedMe: (_d = req === null || req === void 0 ? void 0 : req.user) === null || _d === void 0 ? void 0 : _d._id } }, { new: true, runValidators: true, context: 'query', session });
        yield session.commitTransaction();
        session.endSession();
        res.status(http_status_1.default.OK).json({
            success: true,
            status: http_status_1.default.OK,
            message: 'User liked successfully',
            data: { updateLikeMeFiled, updateLikeFiled },
        });
    }
    catch (err) {
        next(err);
    }
}));
exports.multipleImageUploadController = (0, catchAsync_1.catchAsync)((req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    var _a, _b;
    if (!req.files || Object.keys(req.files).length === 0) {
        throw new Error('please provide an image');
    }
    const imageNamePrefix = `${(_a = req === null || req === void 0 ? void 0 : req.user) === null || _a === void 0 ? void 0 : _a.name}_${Math.random().toString().split('.')[1]}`;
    const Imagefiles = Array.isArray(req === null || req === void 0 ? void 0 : req.files) ? req.files : ((_b = req === null || req === void 0 ? void 0 : req.files) === null || _b === void 0 ? void 0 : _b.images) || [];
    const imageUrls = yield Promise.all(Imagefiles.map((file) => __awaiter(void 0, void 0, void 0, function* () {
        const result = yield (0, imageUploader_1.uploadImage)(file === null || file === void 0 ? void 0 : file.path, `${imageNamePrefix}`);
        return result.secure_url;
    })));
    res.status(http_status_1.default.OK).json({
        success: true,
        status: http_status_1.default.OK,
        message: 'image uploaded successfully',
        data: imageUrls
    });
}));
exports.singleImageUploadController = (0, catchAsync_1.catchAsync)((req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    var _a, _b;
    if (!((_a = req.file) === null || _a === void 0 ? void 0 : _a.path)) {
        throw new Error('please provide an image');
    }
    const imageNamePrefix = `${(_b = req === null || req === void 0 ? void 0 : req.user) === null || _b === void 0 ? void 0 : _b.name}_${Math.random().toString().split('.')[1]}`;
    const imagePath = req.file.path;
    const result = yield (0, imageUploader_1.uploadImage)(imagePath, `${imageNamePrefix}`);
    res.status(http_status_1.default.OK).json({
        success: true,
        status: http_status_1.default.OK,
        message: 'image uploaded successfully',
        data: result.secure_url
    });
}));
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
