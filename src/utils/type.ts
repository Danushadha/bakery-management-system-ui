export interface UserData{
    id:number;
    userName:string;
    password:string;
}

export interface LoginData  {
    userName: string;
    password: string;
}

export interface ItemData{
    id:number;
    itemName:string;
    price:number;
    qty:number | "";
}


export interface VehicleDtls{
    id:number;
    vehicleNumber:string;
    driverName:string;
    driverId:number;
    rent:number;
}

export interface orderedItemRequestDto{
    itemId:number;
    qty:number;
}

export interface orderedRequestDTO{

    orderId:number | null;
    vehicleId:number;
    orderedItemsRequestDtoList:orderedItemRequestDto[];
}

export interface OrderedItemsResponseDto {
    itemId: number;
    orderId: number;
    itemName: string;
    unitPrice: number;
    lineTotal: number;
    qty: number;
    shift: string;
}
export interface ReturnOrderResponseDTO {
    returnOrderId:number
    grandRtnTotal: number;
    totalRtnQty: number;
    returnItemsResponseDTOS: {
        itemId:number;
        itemName: string;
        returnQty: number;
        price: number;
        lineTotal: number;
    }[];
}

export interface OrderResponseDto{
    id:number;
    orderNo:string;
    orderDate:string;
    totalAmount:number;
    vehicle:VehicleDtls;
    status:string;
    vehicleRent: number;
    morningTotal:number;
    eveningTotal:number;
    grandTotal:number;
    
    morningItemsResponseDto: OrderedItemsResponseDto[];
    eveningItemsResponseDto: OrderedItemsResponseDto[];
    returnOrderResponseDTO?: ReturnOrderResponseDTO | null;
}

export interface PrintOrderData{
    id:number;
    
    orderNo:string;
    orderDate:string;
    vehicle:VehicleDtls;
    status:string;
    morningTotal:number;
    eveningTotal:number;

    vehicleRent: number;
    grandTotal:number;
    morningItemsResponseDto:OrderedItemsResponseDto[];
    eveningItemsResponseDto:OrderedItemsResponseDto[];
    returnOrderResponseDTO?: ReturnOrderResponseDTO | null;
}

export interface CombinedReturnItems{
    id:number;
    itemName:string;
    price:number;
    morningQty:number;
    eveningQty:number;
    totalQty:number;
}


export interface ReturnOrderData {

    orderId: number | null,
    orderNo: string,
    morningItems: ItemData[],                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           
    eveningItems: ItemData[],
    vehicle: VehicleDtls | null,
    orderDate: string
    returnOrder:ReturnOrderResponseDTO | null
}

export interface ReturnItemModalProps {

    openModel: boolean,
    closeModel: () => void,
    savedOrder: ReturnOrderData
    onRtnSaved: (details: ReturnOrderResponseDTO) => void;
    
}
export interface ReturnOrderConfirmationModuleProps{
    openModel: boolean,
    isLoading:boolean,
    isClose: () => void,
    rtnOrder: ReturnOrderResponseDTO
    

}
export interface ReturnITems extends CombinedReturnItems{

    returnQty:number |"";
}

export interface ReturnIemRequests{
    itemId:number;
    returnQty:number;

}

export interface ReturnIemRequestDto {
    orderId:number;
    returnItems:ReturnIemRequests[];

}

export interface ItemSaleDetailReportResponseDTO{

    itemName:string;
    itemId :number;
    orderNo:string;
    totalQty:number;
    orderDate:string;
}

export interface ReportItemSales{
    rsltsFrom:string;
    rsltsTo:string;
    itemsSales : ItemSaleDetailReportResponseDTO[]
}
