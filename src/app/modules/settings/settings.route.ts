import { Router } from "express";
import { createSettingsController, getAllSettingsController, getSettingsController, updateSettingsController} from "./settings.controller";
import { authentication } from "../../middleware/authentication";

export const settingsRoute = Router()

settingsRoute.post("/create-setting", authentication, createSettingsController);
settingsRoute.get("/get-setting/:title",  getSettingsController);
settingsRoute.get("/get-all-settings",  getAllSettingsController);
settingsRoute.patch("/update-setting/:queryField", authentication, updateSettingsController)