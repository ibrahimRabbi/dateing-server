import { RequestHandler } from "express";
import { SettingsModel } from "./settings.model";
import status from "http-status";
import { catchAsync } from "../../helper/catchAsync";


export const createSettingsController: RequestHandler = catchAsync(async (req, res, next) => {
    console.log(req.user)
    if (req.user.role !== 'admin') {
        throw new Error("unauthorized to create settings");
    }



    const createdSettings = await SettingsModel.create(req.body);
    if (!createdSettings) {
        throw new Error("Failed to create settings");
    }
    res.status(status.OK).json({
        success: true,
        code: status.OK,
        message: "Settings created successfully",
        data: createdSettings
    });
})

export const getSettingsController: RequestHandler = catchAsync(async (req, res, next) => {

    const createdSettings = await SettingsModel.findOne({ queryField: req.params.title });
    if (!createdSettings) {
        throw new Error("Failed to get settings");
    }
    res.status(status.OK).json({
        success: true,
        code: status.OK,
        message: "Settings retrived successfully",
        data: createdSettings
    });
})

export const getAllSettingsController: RequestHandler = catchAsync(async (req, res, next) => {

    const createdSettings = await SettingsModel.find();
    if (!createdSettings) {
        throw new Error("Failed to create settings");
    }
    res.status(status.OK).json({
        success: true,
        code: status.OK,
        message: "Settings created successfully",
        data: createdSettings
    });
})

export const updateSettingsController: RequestHandler = catchAsync(async (req, res, next) => {

    if (req.user.role !== 'admin') {
        throw new Error("unauthorized to update settings");
    }

    if (!req.params?.queryField) {
        throw new Error("queryField is required for update");
    }

    const updateSettings = await SettingsModel.findOneAndUpdate(
        { queryField: req.params?.queryField },
        { value: req.body.value },
        { new: true, runValidators: true }
    );

    if (!updateSettings) {
        throw new Error("Failed to update settings");
    }

    res.status(status.OK).json({
        success: true,
        code: status.OK,
        message: "Settings updated successfully",
        data: updateSettings
    });
})