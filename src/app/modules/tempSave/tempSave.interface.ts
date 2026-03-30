import { Types } from "mongoose"

export type Taddress = {
    type: 'Point',
    coordinates: number[]
}

export type TtempUser = {
    name: string,
    email: string,
    phoneNumber: string,
    password: string,
   
}