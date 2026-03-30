import { Router } from "express";
import { authentication } from "../../middleware/authentication";
import { deletePurchesHistoryController, getGiftPurchesHistoryController, getSinglePurchesHistoryController, getSubscriptionPurchesHistoryController } from "./purches.controller";

export const purchesRoute = Router()

purchesRoute.get('/get-subscription-purches-history', authentication, getSubscriptionPurchesHistoryController)
purchesRoute.get('/get-gift-purches-history', authentication, getGiftPurchesHistoryController)
purchesRoute.get('/get-single-purches-history/:id', authentication, getSinglePurchesHistoryController)
purchesRoute.patch('/delete-purches-history/:id', authentication, deletePurchesHistoryController)