import express from "express";
import { subscriptionController } from "./subs.controller";

export const subscriptionRoute = express.Router();

subscriptionRoute.post('/', subscriptionController.createSubscription);
subscriptionRoute.get('/', subscriptionController.getAllSubscriptions);
subscriptionRoute.get('/:id', subscriptionController.getSubscriptionById);
subscriptionRoute.patch('/:id', subscriptionController.updateSubscription);
subscriptionRoute.delete('/:id', subscriptionController.deleteSubscription);

 