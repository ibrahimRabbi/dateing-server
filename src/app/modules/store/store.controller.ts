import { NextFunction, Request, Response } from "express";
import productsModel from "./store.model";
import status from "http-status";
import { catchAsync } from "../../helper/catchAsync";
import userModel from "../user/user.model";


export const createProductController = catchAsync(async (req: Request, res: Response, next: NextFunction) => {

    if (req?.user?.role !== 'admin') {
        throw new Error('unauthorized to create product')
    }

    const checkBefore = await productsModel.findOne({ name: req.body.title });
    if (checkBefore) {
        throw new Error("Product already exist");
    }

    const product = await productsModel.create(req.body);
    res.status(status.CREATED).json({
        status: status.CREATED,
        success: true,
        message: "Product created successfully",
        data: product,
    });
})

export const getAllProductForAdminController = catchAsync(async (req: Request, res: Response, next: NextFunction) => {

    if (req.user.role !== 'admin') {
        throw new Error('unauthorized to get products')
    }
    const product = await productsModel.find({ isDeleted: { $ne: true } });
    res.status(status.OK).json({
        status: status.OK,
        success: true,
        message: "Products retrieved successfully",
        data: product,
    });
})

export const getAllProductForUserController = catchAsync(async (req: Request, res: Response, next: NextFunction) => {

    const user = await userModel.findById(req.user?._id).select('rings flowers')
    const product = await productsModel.find({ isDeleted: { $ne: true } });
    res.status(status.OK).json({
        status: status.OK,
        success: true,
        message: "Products retrieved successfully",
        data: {
            product,
            availableBlance: user
        },
    });
})

export const getSingleProductController = catchAsync(async (req: Request, res: Response, next: NextFunction) => {

    const product = await productsModel.findById(req.params.id);
    res.status(status.OK).json({
        status: status.OK,
        success: true,
        message: "Product retrieved successfully",
        data: product,
    });
})


export const deleteProductController = catchAsync(async (req: Request, res: Response, next: NextFunction) => {

    if (req?.user?.role !== 'admin') {
        throw new Error('unauthorized to update products')
    }

    const product = await productsModel.findByIdAndDelete(req?.params.id);
    res.status(status.OK).json({
        status: status.OK,
        success: true,
        message: "Product deleted successfully",
        data: product,
    });
})


export const updateProductController = catchAsync(async (req: Request, res: Response, next: NextFunction) => {

    if (req?.user?.role !== 'admin') {
        throw new Error('unauthorized to update products')
    }
    const product = await productsModel.findByIdAndUpdate(req?.params.id, req?.body, { new: true, runValidators: true, context: 'query' });
    res.status(status.OK).json({
        status: status.OK,
        success: true,
        message: "Product retrieved successfully",
        data: product,
    });
})