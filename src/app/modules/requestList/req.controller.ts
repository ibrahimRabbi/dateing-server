import { Request, Response } from 'express';
import { acceptRequestServices, createRequestServices, } from './req.services';
import { catchAsync } from '../../helper/catchAsync';
import status from 'http-status';
import RequestListModel from './req.model';


const createRequest = catchAsync(async (req: Request, res: Response) => {

  const result = await createRequestServices(req);
  res.status(201).json({
    success: true,
    status: status.CREATED,
    message: 'Request Sent successfully',
    data: result,
  });


})

const getAllRequests = catchAsync(async (req: Request, res: Response) => {

  const result = await RequestListModel.find({ userId: req?.user?._id }).populate('senderId', 'name email profileImage');
  if (!result) {
    throw new Error('No requests found');
  }
  res.status(200).json({
    success: true,
    status: status.OK,
    message: 'Requests retrieved successfully',
    data: result,
  });

})

const acceptRequest = catchAsync(async (req: Request, res: Response) => {

  const result = await acceptRequestServices(req)
  res.status(200).json({
    status: status.OK,
    success: true,
    message: 'Request accepted successfully',
    data: result,
  });

})

const getRequestById = catchAsync(async (req: Request, res: Response) => {

  const { id } = req.params;
  const result = await RequestListModel.findById(id).populate('myId userId');
  res.status(200).json({
    success: true,
    message: 'Request retrieved successfully',
    data: result,
  });

});

const deleteRequestById = catchAsync(async (req: Request, res: Response) => {

  const { id } = req.params;
  const result = await RequestListModel.findByIdAndDelete(id);
  res.status(200).json({
    success: true,
    message: 'Request deleted successfully',
    data: result,
  });

});


const deleteRequest = catchAsync(async (req: Request, res: Response) => {

  const { id } = req.params;
  const result = await RequestListModel.findByIdAndDelete(id);

  res.status(200).json({
    success: true,
    message: 'Request deleted successfully',
    data: result,
  });

})

export const RequestListController = {
  createRequest,
  getAllRequests,
  getRequestById,
  acceptRequest,
  deleteRequestById,
  deleteRequest,
};