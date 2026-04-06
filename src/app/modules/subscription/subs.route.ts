import express from "express";
import { subscriptionController } from "./subs.controller";

export const subscriptionRoute = express.Router();

subscriptionRoute.post('/', subscriptionController.createSubscription);
subscriptionRoute.get('/', subscriptionController.getAllSubscriptions);
subscriptionRoute.get('/:plan_key', subscriptionController.getSubscriptionByKey);
subscriptionRoute.patch('/:id', subscriptionController.updateSubscription);
subscriptionRoute.delete('/:id', subscriptionController.deleteSubscription);

 