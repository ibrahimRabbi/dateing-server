import express from 'express';
import { createProductController, deleteProductController, getAllProductForAdminController, getAllProductForUserController, getSingleProductController, updateProductController } from './store.controller';
import { authentication } from '../../middleware/authentication';

export const productRoute = express.Router();

// Route for creating a new store item
productRoute.post('/add-product', authentication, createProductController);
productRoute.get('/get-all-product', authentication, getAllProductForAdminController);
productRoute.get('/get-all-products', authentication, getAllProductForUserController);
productRoute.get('/get-single-product/:id', getSingleProductController);
productRoute.patch('/update-product/:id', authentication, updateProductController);
productRoute.delete('/delete-product/:id', authentication, deleteProductController);


