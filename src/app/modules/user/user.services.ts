import nodeMailer from "nodemailer";
import { envData } from "../../config/config";
import { Tuser } from "./user.interface";
import jwt, { JwtPayload } from 'jsonwebtoken'
import { generateOtpCode } from "../../helper/otpGenarator";
import { templeteString } from "../../helper/emailTemplete";
import { Request } from "express";
import userModel from "./user.model";
import TempuserModel from "../tempSave/tempSave.model";



export const createUserServices = async (payload: Tuser) => {

    const otpCode = generateOtpCode()

    const checkExistancy = await userModel.findOne({ email: payload.email });
    const checkExistancy2 = await userModel.findOne({phoneNumber:payload.phoneNumber });

    if (checkExistancy ) {
        throw new Error('user already exists')
    }

    if (checkExistancy2 ) {
        throw new Error('user already exists')
    }

    const creating = await TempuserModel.create(payload)
    if (!creating) {
        throw new Error('faild to create user')
    }


    const transporter = nodeMailer.createTransport({
        service: 'gmail',
        port: 587,
        secure: false,
        auth: {
            user: envData.email,
            pass: envData.emailPassword
        }
    })

    const send = await transporter.sendMail({
        from: {
            name: 'Rumblle',
            address: envData.email as string
        },
        to: payload.email as string,
        subject: 'Rumble email verification code--Sign Up',
        text: '',
        html: templeteString(payload.email, otpCode)
    })

    if (!send.response) {
        throw new Error('faild to send email')
    }

    const credentials = {
        userId: creating._id,
        otpCode: otpCode
    }

    const verificationToken = jwt.sign(credentials, envData.secretKey as string, { expiresIn: '10m' })
    return verificationToken

}


export const signUpOtpServices = async (req: Request) => {

    try {
        const authHeader = req?.headers?.authorization;
        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            throw new Error("Unauthorized: No token provided");
        }

        const token = req.headers.authorization?.split(' ')[1];

        if (!token) {
            throw new Error("Unauthorized: No token provided");
        }


        const decodeUser = jwt.verify(token, envData.secretKey as string) as JwtPayload;


        if (!decodeUser) {
            throw new Error('unauthorized user')
        }

        if (decodeUser?.otpCode !== req.body?.otpCode) {
            throw new Error('invalid otp')
        }

        const findTempUser = await TempuserModel.findById(decodeUser?.userId);
        if (!findTempUser) {
            throw new Error('temp user not found')
        }

        const newUserPayload: Partial<Tuser> = {
            name: findTempUser.name,
            email: findTempUser.email,
            phoneNumber: findTempUser.phoneNumber,
            password: findTempUser.password,
            isEmailVerified:true
        }

        const creatingMainUser = await userModel.create(newUserPayload)
        if (!creatingMainUser) {
            throw new Error('faild to create user')
        }

        const deleting = await TempuserModel.findByIdAndDelete(decodeUser?.userId);
        if (!deleting) {
            throw new Error('faild to delete temp user')
        }

        const credentials:Partial<Tuser> = {
            name: creatingMainUser.name,
            email: creatingMainUser.email,
            gender: creatingMainUser.gender,
            profileImage : creatingMainUser.profileImage ,
        }
        const accessToken = jwt.sign(credentials, envData.secretKey as string, { expiresIn: '12d' })
        return { accessToken, data: creatingMainUser };

    } catch (err: any) {
        if (err.name === 'TokenExpiredError') {
            throw new Error("otp code expierd");
        }

        throw new Error(err)
    }





}

