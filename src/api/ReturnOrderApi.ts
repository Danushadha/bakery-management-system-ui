import api from "./axiosInstance"
import type {ReturnIemRequestDto} from "../utils/type.ts"


export const saveReturnItems  = async (returnItems:ReturnIemRequestDto )=>{
    return await api.post("api/returnItemControler",returnItems)

}