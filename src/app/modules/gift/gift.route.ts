import { Router } from "express";
import { deleteGiftsController, getAllGiftsForAdminController , getMyGiftsController, sendGiftController, updateGiftsController } from "./gift.controller";
import { authentication } from "../../middleware/authentication";

export const giftRoute = Router()

giftRoute.post("/send-gift", authentication, sendGiftController);
giftRoute.get("/my-gift", authentication, getMyGiftsController);
giftRoute.get("/all-gift", authentication, getAllGiftsForAdminController);
giftRoute.patch("/update-gift/:id", authentication, updateGiftsController);
giftRoute.patch("/delete-gift/:id", authentication, deleteGiftsController);