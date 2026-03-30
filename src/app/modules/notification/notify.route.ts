import { Router } from "express";
import { countlNotifications, deleteNotifications, getAllNotifications, markNotificationAsRead } from "./notify.controller";
import { authentication } from "../../middleware/authentication";

export const notiFicationRoute = Router()

notiFicationRoute.get('/get-notifications', authentication, getAllNotifications);
notiFicationRoute.delete('/delete-notifications/:id', authentication, deleteNotifications);
notiFicationRoute.get('/count-notifications', authentication, countlNotifications);
notiFicationRoute.patch('/mark-as-read/:id', authentication, markNotificationAsRead);