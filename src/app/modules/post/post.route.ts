import { Router } from "express";
import { authentication } from "../../middleware/authentication";
import { addCommentsController, createPostController, deleteMyPostController, frindsPostController, getMyPostController, LikeDislikeController } from "./post.controller";

export const postRoute = Router()

postRoute.post('/create-post', authentication, createPostController)
postRoute.get('/my-post', authentication, getMyPostController)
postRoute.delete('/delete-my-post/:id', authentication, deleteMyPostController)
postRoute.get('/friend-post', authentication, frindsPostController)
postRoute.patch('/add-comments', authentication, addCommentsController)
postRoute.patch('/like-dislike', authentication, LikeDislikeController)
