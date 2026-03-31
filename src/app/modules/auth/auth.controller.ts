import { RequestHandler } from "express";
import { catchAsync } from "../../helper/catchAsync";
import status from "http-status";
import { forgetPasswordService, signInService, updateUserServices, verifyOtpServices } from "./auth.service";
import userModel from "../user/user.model";
import calculateAge from "../../helper/calculateAge";
import { Tuser } from "../user/user.interface";
import { envData } from "../../config/config";
import  jwt from 'jsonwebtoken'



export const signInController: RequestHandler = catchAsync(async (req, res, next) => {

    const signin = await signInService(req.body);

    res.status(status.OK).json({
        success: true,
        status: status.OK,
        message: "sign in successfully",
        ...signin
    });

})

export const forgetPasswordController: RequestHandler = catchAsync(async (req, res, next) => {

    const verificationToken = await forgetPasswordService(req);

    res.status(status.OK).json({
        success: true,
        status: status.OK,
        message: "we have sent email verification code to your email",
        verificationToken : verificationToken
    });

})

export const verifyOtpController: RequestHandler = catchAsync(async (req, res, next) => {

    const verifyOtp = await verifyOtpServices(req);

    res.status(status.OK).json({
        success: true,
        status: status.OK,
        message: "otp verified successfully",
        data: verifyOtp
    });

})

export const resetPasswordController: RequestHandler = catchAsync(async (req, res, next) => {

    const resetPassword = await userModel.findByIdAndUpdate(req?.body?.userId, { password: req.body?.newPassword }, { new: true, runValidators: true, context: 'query' })

    if (!resetPassword) {
        throw new Error('faild to update password')
    }

    res.status(status.OK).json({
        success: true,
        status: status.OK,
        message: "profile has been updated",
        data: resetPassword
    });

})

export const updateProfileController: RequestHandler = catchAsync(async (req, res, next) => {

    const data: Tuser = {
        ...req.body,
        age: calculateAge(req.body?.birthday) || req.user?.age,
    }

    const updating = await updateUserServices(req, data)

    if (!updating) {
        throw new Error('faild to update profile')
    }

    res.status(status.OK).json({
        success: true,
        status: status.OK,
        message: "profile has been updated",
        data: updating
    });

})
 

export const addAddressController: RequestHandler = catchAsync(async (req, res, next) => {

    if (!req.body?.coordinates?.length) {
        throw new Error('invalid Coordinates')
    }
    const updatingAdress = await userModel.findByIdAndUpdate(
        req.user?._id,
        { address: { type: 'Point', coordinates: req.body?.coordinates.reverse() }, isCompelete: true },
        { new: true, runValidators: true, context: 'query' }
    )


    if (!updatingAdress) {
        throw new Error('faild to update address')
    }

    const credentials = {
        name: updatingAdress.name,
        email: updatingAdress.email,
        role: updatingAdress.role,
        gender: updatingAdress.gender
    }

    const accessToken = jwt.sign(credentials, envData.secretKey as string, { expiresIn: '12d' })
   

    res.status(status.OK).json({
        success: true,
        status: status.OK,
        message: "Address has been updated",
        token : accessToken,
        data: updatingAdress
    });

})

export const changePasswordController: RequestHandler = catchAsync(async (req, res, next) => {

    const findUser = await userModel.findById(req?.user?._id).select('password')
    if (!findUser) {
        throw new Error('something went erong')
    }

    if (findUser?.password !== req?.body?.currentPassword) {
        throw new Error('invalid current password')
    }

    const updatePassword = await userModel.findByIdAndUpdate(findUser?._id, { password: req?.body?.newPassword }, { new: true, runValidators: true, context: 'query' })
    if (!updatePassword) {
        throw new Error('faild to update password')
    }

    res.status(status.OK).json({
        success: true,
        status: status.OK,
        message: 'password has been changed',
        data: updatePassword
    })

})

export const getMyProfileController: RequestHandler = catchAsync(async (req, res, next) => {

    res.status(status.OK).json({
        success: true,
        status: status.OK,
        message: 'profile retrived successfully',
        data: req.user
    })

})
