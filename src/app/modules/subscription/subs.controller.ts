import { Request, Response } from "express";
import { subscriptionServices } from "./subs.services";

import httpStatus from "http-status";
import { catchAsync } from "../../helper/catchAsync";
import subscriptionModel from "./subs.model";
import userModel from "../user/user.model";



const createSubscription = catchAsync(async (req: Request, res: Response) => {

  const checkBefore = await subscriptionModel.findOne({ plan: req?.body?.plan, duration: req?.body?.duration })
  if (checkBefore) {
    throw new Error('this subscription alrerady exist')
  }

  const result = await subscriptionServices.createSubscription(req.body);
  res.status(httpStatus.CREATED).json({
    success: true,
    status: httpStatus.CREATED,
    message: "Subscription created successfully",
    data: result,
  });
})

const getAllSubscriptions = catchAsync(async (req: Request, res: Response) => {
  const result = await subscriptionServices.getAllSubscriptions();
  const totalSubscribeUser = await userModel.find({ subscriptionStatus: 'active' }).countDocuments()

  res.status(httpStatus.OK).json({
    success: true,
    status: httpStatus.OK,
    message: "Subscription retrived successfully",
    data: result,
    meta: { totalSubscribeUser }
  });
})

const getSubscriptionByKey = catchAsync(async (req: Request, res: Response) => {
  const result = await subscriptionServices.getSubscriptionByKey(req.params?.plan_key);
  res.status(httpStatus.OK).json({
    success: true,
    status: httpStatus.OK,
    message: "Subscription retrived successfully",
    data: result,
  });
})

const updateSubscription = catchAsync(async (req: Request, res: Response) => {
  const updatingSubs = await subscriptionModel.findByIdAndUpdate(req.params?.id, req?.body, { new: true, context: 'query', runValidators: true })
  if (!updatingSubs) {
    throw new Error('faild to update subscription')
  }

  res.status(httpStatus.OK).json({
    success: true,
    status: httpStatus.OK,
    message: "Subscription updatede successfully",
    data: updatingSubs,
  })


})

const deleteSubscription = catchAsync(async (req: Request, res: Response) => {
  const deleteSubscription = await subscriptionModel.findByIdAndDelete(req?.params?.id)
  if (!deleteSubscription) {
    throw new Error('faild to delete subscription')
  }

  res.status(httpStatus.OK).json({
    success: true,
    status: httpStatus.OK,
    message: "Subscription deleted successfully",
    data: deleteSubscription,
  })
})

export const subscriptionController = {
  createSubscription,
  getAllSubscriptions,
  getSubscriptionByKey,
  updateSubscription,
  deleteSubscription,
};