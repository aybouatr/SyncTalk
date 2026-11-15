import { Response } from "express";
import { SessionDataGet } from "./types";

export function Success(res : Response, message : string, data : any, code : number) {
    return res.status(code).json({
        status : 'success',
        message : message,
        data : data
    });
}

export function Fail(res : Response, error : string, code : number) {
    return res.status(code).json({
        status : 'failed',
        message : error
    });
}