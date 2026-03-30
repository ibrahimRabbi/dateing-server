import { Router } from "express";
import { authRoute } from "../modules/auth/auth.router";
import { userRoute } from "../modules/user/user.route";
import { settingsRoute } from "../modules/settings/settings.route";

import { postRoute } from "../modules/post/post.route";
import { conversationRoute } from "../modules/conversation/conversation.route";

import { requestListRoute } from "../modules/requestList/req.route";
import { productRoute } from "../modules/store/store.route";
import { subscriptionRoute } from "../modules/subscription/subs.route";
import { notiFicationRoute } from "../modules/notification/notify.route";
import { giftRoute } from "../modules/gift/gift.route";
import { purchesRoute } from "../modules/purches/purches.route";


export const router = Router()

router.use('/auth', authRoute)
router.use('/user', userRoute)
router.use('/settings', settingsRoute)
router.use('/post', postRoute)
router.use('/conversation', conversationRoute)
router.use('/products', productRoute)
router.use('/friends', requestListRoute)
router.use('/subscription', subscriptionRoute)
router.use('/notification', notiFicationRoute)
router.use('/gift', giftRoute)
router.use('/purches', purchesRoute)

router.get('/', (req, res) => {
    res.json({ title: 'hello world welcome to dating server' })
})