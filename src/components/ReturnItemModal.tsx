import styles from "../components/styles/ReturnItemModal.module.css"
import { useState, useEffect, useRef } from "react";
import type { CombinedReturnItems, ReturnItemModalProps, ReturnITems, ReturnOrderResponseDTO } from "../utils/type";
import { saveReturnItems } from "../api/ReturnOrderApi"
import RtnOdConModel from "../components/ReturnOrderConfirmationModule"


function ReturnItemModal({ openModel, closeModel, savedOrder, onRtnSaved }: ReturnItemModalProps) {

    const [rtnItems, setRtnItems] = useState<ReturnITems[]>([])
    const [errorMsg, setErrorMsg] = useState<{ itemId: number; message: string } | null>(null)
    const [isSaving, setIsSaving] = useState<boolean>(false)
    const [savedRtnOrdDtls, setSavedRtnOrdDtls] = useState<ReturnOrderResponseDTO | null>(null)
    const [saveSuccess, setSaveSuccess] = useState(false)
    const [noItemErMsg, setNoItemErMsg] = useState(false)

    const RtnSaveLockRef = useRef(false)

    const itemMap = new Map<number, CombinedReturnItems>()

    savedOrder.morningItems.forEach((item) => {

        const qty = Number(item.qty) || 0

        itemMap.set(item.id, {
            id: item.id,
            itemName: item.itemName,
            price: item.price,
            morningQty: qty,
            eveningQty: 0,

            totalQty: qty
        })

    });

    savedOrder.eveningItems.forEach((item) => {

        const qty = Number(item.qty) || 0

        const existingItem = itemMap.get(item.id)

        if (existingItem) {

            existingItem.eveningQty += qty
        }
        else {

            itemMap.set(item.id, {
                id: item.id,
                itemName: item.itemName,
                price: item.price,
                morningQty: 0,
                eveningQty: qty,
                totalQty: qty
            })

        }

    })

    const combinedItems = Array.from(itemMap.values()).map((item) => ({

        ...item,
        totalQty: item.eveningQty + item.morningQty


    }))

    const fltdCombinedItems = combinedItems.filter((item) => {
        return item.totalQty > 0
    })

    useEffect(() => {

        if (openModel) {
            console.log("this is what coming to model ", savedOrder)



            const savedReturns = savedOrder.returnOrder;

            if (savedReturns && savedReturns.returnItemsResponseDTOS.length > 0) {

                setRtnItems(

                    savedReturns.returnItemsResponseDTOS.map(
                        returnItem => {
                            const originalitem = fltdCombinedItems.find(item => item.id === returnItem.itemId)

                            return {
                                ...(originalitem!),
                                returnQty: returnItem.returnQty
                            }

                        }


                    )

                )
            } else {
                setRtnItems([])
            }





            setErrorMsg(null);
        }

    }, [openModel, savedOrder.orderId, savedOrder.returnOrder]);


    if (!openModel) return null;


    const handleChange = (event: React.ChangeEvent<HTMLInputElement>, item: CombinedReturnItems) => {


        const value = event.target.value

        setNoItemErMsg(false)

        if (value === "") {

            setRtnItems(prev =>
                prev.map(returnItem =>
                    returnItem.id === item.id
                        ? { ...returnItem, returnQty: "" } :
                        returnItem
                )
            )
            return

        }

        const qty = Number(value)

        if (!Number.isInteger(qty)) {
            setErrorMsg({
                itemId: item.id,
                message: "Please Enter Valid Qty"
            })
            return

        }
        if (qty < 0) {
            setErrorMsg({
                itemId: item.id,
                message: `Qty Cannot be Less Than ${item.totalQty}`
            })

            return
        }
        if (qty > item.totalQty) {
            setErrorMsg({
                itemId: item.id,
                message: `Qty Cannot be Greater Than ${item.totalQty}`
            })

            return
        }

        setErrorMsg(null);

        setRtnItems(prev => {


            // here finding the existing item to update the return qty
            const existItem = prev.find(returnItem => returnItem.id === item.id)

            if (existItem) {
                return prev.map(returnItem => returnItem.id === item.id ?
                    { ...returnItem, returnQty: qty }
                    : returnItem


                )
            }

            else {


                return [
                    ...prev, {
                        ...item,
                        returnQty: qty
                    }
                ]


            }
        })



    }

    const handleUpdate = async () => {

        if (RtnSaveLockRef.current) return

        const hasReturnQty = rtnItems.some(
            item => Number(item.returnQty) > 0
        );

        if (!hasReturnQty) {
            setNoItemErMsg(true)
            return;
        }

        if (savedOrder.orderId === null) {
            alert("Invalid order ID");
            return;
        }


        const ReturnDataPayload = {

            orderId: savedOrder.orderId,

            returnItems: rtnItems.map(rtnItem => (({
                itemId: rtnItem.id,
                returnQty: Number(rtnItem.returnQty)
            })))
        }


        console.log("Return Items:", ReturnDataPayload);
        console.log("what is returning to database", rtnItems)

        try {

            RtnSaveLockRef.current = true
            setIsSaving(true);

            const response = await saveReturnItems(ReturnDataPayload)
            console.log("return response data ", response.data)
            //what send to confirmation modal
            setSavedRtnOrdDtls(response.data)

            //what send to parent to update main order 
            onRtnSaved(response.data)

            setSaveSuccess(true)

            setRtnItems([])
            setNoItemErMsg(false)

            setErrorMsg(null)


        }
        catch (error) {

            console.log("error saving returns", error)

        }

        finally {
            RtnSaveLockRef.current = false;

            setIsSaving(false)
        }



    }

    const clearReturnSatate = () => {

        setRtnItems([])
        setNoItemErMsg(false)
        setErrorMsg(null)
    }

    const handleCancel = () => {
        clearReturnSatate()
        closeModel()
    }


    return (
        <>
            {savedRtnOrdDtls !== null && (
                <RtnOdConModel
                    openModel={isSaving || saveSuccess}
                    isClose={() => {
                        setSaveSuccess(false)
                        closeModel()
                    }}
                    isLoading={isSaving}
                    rtnOrder={savedRtnOrdDtls} />


            )}

            <div className={styles.overLay}>



                <div className={styles.model}>

                    {noItemErMsg && (

                        <div className={styles.errorMsgDiv}>

                            <h1>NO RETURNS TO UPDATE</h1>
                            <h2>Please Enter Atleast One Return Qty</h2>

                        </div>)}


                    <div className={styles.modelHeader}>
                        <h2>Update Your Returns</h2>


                        <div className={styles.modelHeaderContent}>

                            <p>Order No :- {savedOrder.orderNo}</p>
                            <p>Vehicle :- {savedOrder.vehicle ?.vehicleNumber}</p>
                            <p>Driver :- {savedOrder.vehicle ?.driverName} </p>
                            <p>Date  :- {savedOrder.orderDate}</p>
                        </div>

                    </div>

                    <div className={styles.modelBody}>

                        <div className={styles.tableContainer}>
                            <div className={styles.tableHdFixed}>

                                <table className={styles.rtnTbl}>
                                    <thead>
                                        <tr>
                                            <th>#</th>
                                            <th>Item Name</th>
                                            <th>Morning Qty</th>
                                            <th>Evening Qty</th>
                                            <th>Total Qty</th>
                                            <th>Returned Qty</th>
                                        </tr>

                                    </thead>
                                </table>

                            </div>

                            <div className={styles.tableBdScroll}>
                                <table className={styles.rtnTbl}>

                                    <tbody>
                                        {

                                            fltdCombinedItems.map((item, index) => (

                                                <tr key={item.id}>

                                                    <td>{index + 1}</td>
                                                    <td>{item.itemName} <br />
                                                        @Rs {Number(item.price).toFixed(2)}
                                                    </td>

                                                    <td>{item.morningQty}</td>
                                                    <td>{item.eveningQty}</td>
                                                    <td>{item.totalQty}</td>
                                                    <td>
                                                        <div className={styles.errorDiv}>
                                                            {errorMsg ?.itemId === item.id &&
                                                                <p>{errorMsg.message}</p> }

                                                        </div>
                                                        <input type="number" min="0" max={item.totalQty}
                                                            value={rtnItems.find(returnitem => returnitem.id === item.id) ?.returnQty ?? ""}
                                                            onChange={(event) => handleChange(event, item)} />

                                                    </td>

                                                    <td>

                                                    </td>



                                                </tr>
                                            ))


                                        }


                                    </tbody>

                                </table>

                            </div>



                        </div>




                    </div>


                    <div className={styles.btnPannel}>

                        <button className={styles.btnPannelBtn} onClick={handleUpdate}>Update</button>
                        <button className={styles.btnPannelBtn} onClick={handleCancel}>Close</button>

                    </div>

                </div>

            </div>


        </>
    )



}
export default ReturnItemModal