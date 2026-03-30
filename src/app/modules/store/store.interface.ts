import { Schema, Types } from "mongoose";

export type TStore = {
    title : 'flowers' | "rings";
    price : string;
    image : string;
    isDeleted : boolean;
}