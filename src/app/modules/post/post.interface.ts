import { Types } from "mongoose"

export type Tcomments = {content:string,  commentorId:Types.ObjectId}
export type TLike = {perform: 'like'|'dislike' ,  performerId:Types.ObjectId}
export type Tpost = {
    userId : Types.ObjectId;
    caption : string;
    images : string[];
    comments : Tcomments[];
    likes : TLike[];
    isDeleted : boolean;
}