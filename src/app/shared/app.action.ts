import { LoginModel } from "../models/login.model";


export class SetUser {
    static readonly type='[User] set user';
    constructor(public payload: LoginModel) {}
}

export class GetUser {
    static readonly type = '[User] get';
}
