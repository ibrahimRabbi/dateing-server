import status from 'http-status';
import { RequestHandler } from "express";
import { catchAsync } from "../../helper/catchAsync";
import purchesModel from "./purches.model";

export const getSubscriptionPurchesHistoryController: RequestHandler = catchAsync(async (req, res) => {

    if (req?.user?.role !== 'admin') {
        throw new Error('unauthorised to get purches history')
    }

    const queryData: any = {
        purchessType: 'subscription',
        isDeleted: { $ne: true },
    };

    const pageNumber: number = parseInt(req?.query?.page as string) || 1
    const limitValue: number = parseInt(req.query?.limit as string) || 2
    const skipValue = (pageNumber - 1) * limitValue


    // if (req.query.search) {
    //     queryData.purchessType = { $regex: req.query.search, $options: 'i' }
    //     queryData.userId = { $regex: req.query.search, $options: 'i' }
    // }

    const findingsubsHistory = await purchesModel.find(queryData).skip(skipValue).limit(limitValue).sort({ createdAt: -1 }).populate('userId', "name email profileImage")
    const totalDocument = await purchesModel.countDocuments(queryData)

    res.status(status.OK).json({
        success: true,
        status: status.OK,
        message: 'subscription purchess history retrived successfully',
        data: findingsubsHistory,
        meta: {
            totalDocument,
            pageNumber: pageNumber,
            limitValue: limitValue
        }
    })
})

export const getGiftPurchesHistoryController: RequestHandler = catchAsync(async (req, res) => {

    if (req?.user?.role !== 'admin') {
        throw new Error('unauthorised to get purches history')
    }

    const queryData: any = {
        purchessType: { $ne: 'subscription' },
        isDeleted: { $ne: true },
    };

    const pageNumber: number = parseInt(req?.query?.page as string) || 1
    const limitValue: number = parseInt(req.query?.limit as string) || 2
    const skipValue = (pageNumber - 1) * limitValue


    // if (req.query.search) {
    //     queryData.purchessType = { $regex: req.query.search, $options: 'i' }
    //     queryData.userId = { $regex: req.query.search, $options: 'i' }
    // }

    const findingiftHistory = await purchesModel.find(queryData).skip(skipValue).limit(limitValue).sort({ createdAt: -1 }).populate('userId', "name email profileImage")
    const totalDocument = await purchesModel.countDocuments(queryData)

    res.status(status.OK).json({
        success: true,
        status: status.OK,
        message: 'gift purchess history retrived successfully',
        data: findingiftHistory,
        meta: {
            totalDocument,
            pageNumber: pageNumber,
            limitValue: limitValue
        }
    })
})

export const getSinglePurchesHistoryController: RequestHandler = catchAsync(async (req, res) => {

    if (req?.user?.role !== 'admin') {
        throw new Error('unauthorised to get purches history')
    }

    const findingsHistory = await purchesModel.findById(req?.params?.id).populate('userId', "name email profileImage")


    res.status(status.OK).json({
        success: true,
        status: status.OK,
        message: 'purches history retrived successfully',
        data: findingsHistory
    })
})

export const deletePurchesHistoryController: RequestHandler = catchAsync(async (req, res) => {

    if (req?.user?.role !== 'admin') {
        throw new Error('unauthorised to get purches history')
    }

    const findingsHistory = await purchesModel.findByIdAndUpdate(req?.params?.id, { isDeleted: true }, { new: true, runValidators: true, context: 'query' })


    res.status(status.OK).json({
        success: true,
        status: status.OK,
        message: 'purches history deleted successfully',
        data: findingsHistory
    })
})