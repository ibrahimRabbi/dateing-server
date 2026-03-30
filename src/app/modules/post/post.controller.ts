
import { NextFunction, Request, Response } from "express";
import { catchAsync } from "../../helper/catchAsync";
import PostModel from "./post.model";
import status from "http-status";
import { Tcomments, TLike, Tpost } from "./post.interface";
import userModel from '../user/user.model';


export const createPostController = catchAsync(async (req: Request, res: Response, next: NextFunction) => {

    const data: Tpost = {
        userId: req?.user?._id,
        ...req.body,
        comments: [],
        isDeleted: false
    }

    const creating = await PostModel.create(data)
    if (!creating) {
        throw new Error('faild to create post please try again')
    }

    res.status(status.CREATED).json({
        succcess: true,
        status: status.CREATED,
        message: 'post created successfully',
        data: creating
    })
})

export const getMyPostController = catchAsync(async (req: Request, res: Response, next: NextFunction) => {

    const getMypost = await PostModel.find({ userId: req?.user?._id }).populate('comments.commentorId', 'name email profileImage').sort({ createdAt: -1 })
    if (!getMypost) {
        throw new Error('faild to create post please try again')
    }

    res.status(status.OK).json({
        succcess: true,
        status: status.OK,
        message: 'post retrive successfully',
        data: getMypost
    })
})


export const deleteMyPostController = catchAsync(async (req: Request, res: Response, next: NextFunction) => {

    const getMypost = await PostModel.findByIdAndDelete(req.params?.id)
    if (!getMypost) {
        throw new Error('faild to delete post please try again')
    }

    res.status(status.OK).json({
        succcess: true,
        status: status.OK,
        message: 'post deleted successfully',
        data: getMypost
    })
})

export const frindsPostController = catchAsync(async (req: Request, res: Response, next: NextFunction) => {

    const myProfile = await userModel.findById(req?.user?._id)

    const getMyfriendPost = await PostModel.find({ userId: { $in: myProfile?.friends } })
        .populate({ path: 'userId', select: 'name email profileImage' })
        .populate({ path: 'comments.commentorId', select: 'name email profileImage' })
        .sort({ createdAt: -1 })
        .limit(20)

    if (!getMyfriendPost) {
        throw new Error('faild to create post please try again')
    }

    res.status(status.OK).json({
        succcess: true,
        status: status.OK,
        message: 'post retrive successfully',
        data: getMyfriendPost
    })
})

export const addCommentsController = catchAsync(async (req: Request, res: Response, next: NextFunction) => {

    const commentData: Tcomments = {
        content: req.body?.content,
        commentorId: req?.user?._id
    }

    const addingComments = await PostModel.findByIdAndUpdate(req.body?.postId, { $push: { comments: commentData } }, { new: true, runValidators: true, context: 'query' })

    res.status(status.OK).json({
        succcess: true,
        status: status.OK,
        message: 'post retrive successfully',
        data: addingComments
    })

})

export const LikeDislikeController = catchAsync(async (req: Request, res: Response, next: NextFunction) => {

    if (req?.body?.perform === 'like') {
        const likeingPost = await PostModel.findByIdAndUpdate(
            req.body?.postId,
            { $addToSet: { likes: { perform: 'like', performerId: req?.user?._id } } },
            { new: true, runValidators: true, context: 'query' }
        )

        res.status(status.OK).json({
            succcess: true,
            status: status.OK,
            message: 'post liked successfully',
            data: likeingPost
        })
    }

    if (req?.body?.perform === 'dislike') {
        const dislikeingPost = await PostModel.findByIdAndUpdate(
            req.body?.postId,
            { $addToSet: { likes: { perform: 'dislike', performerId: req?.user?._id } } },
            { new: true, runValidators: true, context: 'query' }
        )
        res.status(status.OK).json({
            succcess: true,
            status: status.OK,
            message: 'post disliked successfully',
            data: dislikeingPost
        })
    }

    if (req?.body?.perform === 'withdrowLike' || req?.body?.perform === 'withdrowDislike') {
        const likeingPost = await PostModel.findByIdAndUpdate(
            req.body?.postId,
            { $pull: { likes: { performerId: req?.user?._id } } },
            { new: true, runValidators: true, context: 'query' }
        )
        res.status(status.OK).json({
            succcess: true,
            status: status.OK,
            message: 'post like/dislike withdrow successfully',
            data: likeingPost
        })
    }

})