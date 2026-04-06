import { Router } from "express";
import {blockUserController, createUserController, dashboardRetentionController, deleteUserController, dislikeUserController, getAllFriendsController, getAllUserAdminController, getAllUserController, getBlockUserController, getDiscoverUserController, getSavedUserController, getSingleUserController,  getUserSubscriptionDataController,  likeUserController,  matchUserController, multipleImageUploadController, removeSaveduserController, saveduserController, signUpOtpController, singleImageUploadController, subscriptionController, unblockUserController, unfriendController,  } from "./user.controller";
import { authentication } from "../../middleware/authentication";
import { placeFile } from "../../helper/fileparser";

export const userRoute = Router()


userRoute.post('/create-user', createUserController)
userRoute.post('/signup-otp', signUpOtpController)
userRoute.patch('/subscription', authentication, subscriptionController)
userRoute.get('/get-subscription-status', authentication, getUserSubscriptionDataController)
userRoute.get('/get-single-user/:id', authentication, getSingleUserController)
userRoute.get('/get-all-user', authentication, getAllUserController)
userRoute.get('/get-all-users', authentication, getAllUserAdminController)
userRoute.get('/discover-users', authentication, getDiscoverUserController)
userRoute.get('/match-user', authentication, matchUserController)
userRoute.patch('/block-user', authentication, blockUserController)
userRoute.patch('/unblock-user', authentication, unblockUserController)
userRoute.get('/get-block-list', authentication, getBlockUserController)
userRoute.patch('/saved-user', authentication, saveduserController)
userRoute.get('/get-saved-user', authentication, getSavedUserController)
userRoute.patch('/remove-saved-user', authentication, removeSaveduserController)
userRoute.patch('/delete-user/:id', authentication, deleteUserController)
userRoute.get('/get-friend-list', authentication, getAllFriendsController)
userRoute.patch('/unfriend', authentication, unfriendController)
userRoute.patch('/liked-user', authentication, likeUserController)
userRoute.patch('/disliked-user', authentication, dislikeUserController)
userRoute.get('/dashboard-retention', authentication, dashboardRetentionController)
 


userRoute.post(
    '/uploads',
    placeFile.fields([{ name: 'images', maxCount: 5 }]),
    authentication,
    multipleImageUploadController
)

userRoute.post('/single-upload',placeFile.single('image'),authentication, singleImageUploadController )
 

