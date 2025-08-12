
import { State, Action, StateContext, Selector} from '@ngxs/store';
import { SetUser } from './app.action';
import { LoginModel } from '../models/login.model';

export interface AppStateModel {
    userName: string;
    user: LoginModel
}

export class AppStateModel {
    userName: string = '';
    user: LoginModel = {
        userName: '',
        password: '',
        userId: 0
    };
}

@State<AppStateModel>({
    name: 'user',
    defaults: {
        userName: '',
        user: { 
            userName: '',
            password: '',
            userId: 0
        }
    },    
})  

export class AppState {
    static getDefaultState() {
        return {
            userName: '',
            user: {
                userName: '',
                password: '',
                userId: 0
            }
        }
    }
    @Action(SetUser) 
    setUser({setState}: StateContext<AppStateModel>, {payload}: SetUser) {
        console.log('what is the payload: ', payload);
        setState({
            user: {
                userName: payload.userName,
                password: payload.password,
                userId: payload.userId
            }, 
            userName: payload.userName
        })
    }

     @Selector()
    static getUser(state: AppStateModel) {
        return state.user;
    }


}
