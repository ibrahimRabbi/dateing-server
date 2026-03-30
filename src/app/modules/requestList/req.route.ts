import express from 'express';
import { RequestListController } from './req.controller';
import { authentication } from '../../middleware/authentication';

export const requestListRoute = express.Router();

 
requestListRoute.post('/sent-request', authentication, RequestListController.createRequest);

requestListRoute.get('/get-request', authentication, RequestListController.getAllRequests);

// Route for getting a request by ID
// requestListRoute.get('/accept-request', RequestListController.getRequestById);

// Route for updating a request by ID
requestListRoute.patch('/accept-request', authentication, RequestListController.acceptRequest);
requestListRoute.delete('/delete-request/:id', authentication, RequestListController.deleteRequestById);

 
requestListRoute.delete('/:id', RequestListController.deleteRequest);
 