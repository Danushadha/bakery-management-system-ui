import { forwardRef } from "react"
import type { PrintOrderData } from "../utils/type"
import styles from "../components/styles/ViewOrderPdfComp.module.css"
import logo from "../assets/images/NBLogo.png"


type PrintOrderProps = {
    printOrder: PrintOrderData | null
}

const ViewOrderPdfComp = forwardRef<HTMLDivElement, PrintOrderProps>(({ printOrder }, ref) => {



    if (!printOrder) {

        return <div ref={ref} className={styles.mainDiv}></div>


    }

    const formatDateTime = (dateTime: string) => {
        if (!dateTime) return "";

        return new Date(dateTime).toLocaleString("en-LK", {
            day: "2-digit",
            month: "short",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit",
            hour12: true
        });
    };

    const hasMorning = printOrder.morningItemsResponseDto.some(item => Number(item.qty) > 0)
    const hasEvening = printOrder.eveningItemsResponseDto.some(item => Number(item.qty) > 0)
    const hasreturns = printOrder.returnOrderResponseDTO != null

    console.log("returns available ", hasreturns)

    const getShiftDisplay = () => {


        let shift = "No shift selected"


        if (hasMorning) {
            shift = "Morning"
        }

        if (hasEvening) {
            shift = "Evening"
        }

        if (hasMorning && hasEvening) {

            shift = "Morning & Evening"
        }

        return shift
    }


    return (
        <>
            <div ref={ref} className={styles.mainDiv}>

                <div className={styles.heading}>
                    <div className={styles.headingtext}>

                        <h1>Nethu Bake House</h1>
                        <small> #152/1 Main Road, Attidiya Dehiwala <br /> Contact :- 076 825 4434</small>

                    </div>

                    <div className={styles.logoDiv}>

                        <img src={logo} alt="" />

                    </div>



                </div>



                <div className={styles.orderContDtlsHeading}>

                    <div className={styles.orderContDtlsHeadingleft}>

                        <p><strong>Order No :- </strong>{printOrder.orderNo}</p>
                        <p> <strong>Driver and Vehicle :- </strong> {printOrder.vehicle.driverName} - {printOrder.vehicle.vehicleNumber}</p>

                    </div>

                    <div className={styles.orderContDtlsHeadingRight}>
                        <p><strong>Date :- </strong>{formatDateTime(printOrder.orderDate)}</p>
                        <p> <strong>Shift :- </strong> {getShiftDisplay()}</p>

                    </div>
                </div>

                <div className={styles.itemDiv}>

                    <div className={styles.morningItemsTable}>
                        {hasMorning && (
                            <p><strong>Morning Items</strong></p>

                        )}



                        <table className={styles.itemTable}>

                            <thead>
                                <tr>
                                    <th>Item Name</th>
                                    <th>Unit Price</th>
                                    <th>Qty</th>
                                    <th>Total</th>

                                </tr>

                            </thead>

                            <tbody>
                                {hasMorning && (
                                    printOrder.morningItemsResponseDto.map(item => (
                                        <tr key={item.itemId}>

                                            <td>{item.itemName}</td>
                                            <td>{Number(item.unitPrice).toFixed(2)}</td>
                                            <td>{item.qty}</td>
                                            <td>{Number(item.lineTotal).toFixed(2)}</td>


                                        </tr>
                                    ))
                                )

                                }
                            </tbody>

                        </table>

                    </div>


                    <div className={styles.eveningItemsTable}>

                        {hasEvening && (

                            <>
                                <p><strong>Evening Items</strong></p>




                                <table className={styles.itemTable}>

                                    <thead>
                                        <tr>
                                            <th>Item Name</th>
                                            <th>Unit Price</th>
                                            <th>Qty</th>
                                            <th>Total</th>

                                        </tr>

                                    </thead>

                                    <tbody>
                                        {hasEvening && (
                                            printOrder.eveningItemsResponseDto.map(item => (
                                                <tr key={item.itemId}>

                                                    <td>{item.itemName}</td>
                                                    <td>{Number(item.unitPrice).toFixed(2)}</td>
                                                    <td>{item.qty}</td>
                                                    <td>{Number(item.lineTotal).toFixed(2)}</td>


                                                </tr>
                                            ))
                                        )

                                        }
                                    </tbody>

                                </table>





                            </>
                        )}


                    </div>




                    <div className={styles.returnItemsTable}>

                        {hasreturns && (

                            <>
                                <p><strong>Return Items</strong></p>




                                <table className={styles.itemTable}>

                                    <thead>
                                        <tr>
                                            <th>Item Name</th>
                                            <th>Unit Price</th>
                                            <th>Qty</th>
                                            <th>Total</th>

                                        </tr>

                                    </thead>

                                    <tbody>
                                        {printOrder.returnOrderResponseDTO ?.returnItemsResponseDTOS &&
                                            printOrder.returnOrderResponseDTO.returnItemsResponseDTOS.length > 0 ? (

                                                printOrder.returnOrderResponseDTO.returnItemsResponseDTOS.map((item, index) => (

                                                    <tr key={index}>

                                                        <td>{item.itemName}</td>
                                                        <td>@ Rs. {Number(item.price).toFixed(2)}</td>
                                                        <td>{item.returnQty}</td>
                                                        <td>{Number(item.lineTotal).toFixed(2)}</td>
                                                    </tr>

                                                ))

                                            ) : (

                                                <tr>
                                                    <td colSpan={5}><h2>No return items for this order</h2></td>
                                                </tr>

                                            )}
                                    </tbody>

                                </table>





                            </>
                        )}


                    </div>




                </div>
                <div className={styles.totalDivs}>
                    <p><strong>Morning Total (+):- </strong>Rs. {Number(printOrder.morningTotal).toFixed(2)}</p>
                    <p><strong> Evening Total  (+):- </strong>Rs. {Number(printOrder.eveningTotal).toFixed(2)}</p>

                    {printOrder.vehicleRent > 0 && (
                        <p>
                            <strong> Vehicle Rent  (+) :- </strong>
                            Rs. {Number(printOrder.vehicleRent).toFixed(2)}
                        </p>
                    )}
                    <div className={styles.singleLineSep}></div>
                    <p><strong> Sub Total :- Rs. {Number(printOrder.grandTotal).toFixed(2)}</strong></p>

                    <p>Return Total (-):-  Rs {Number(printOrder ?.returnOrderResponseDTO ?.grandRtnTotal ?? 0).toFixed(2)}</p>

                    <div className={styles.singleLineSep}></div>
                    <p><strong> Grand Total :- Rs.
                    {
                            (
                                Number(printOrder.grandTotal) -
                                Number(printOrder ?.returnOrderResponseDTO ?.grandRtnTotal ?? 0)
                            ).toFixed(2)}</strong></p>


                    <div className={styles.singleLineSep}></div>
                    <div className={styles.singleLineSep}></div>
                </div>


                <div className={styles.signatureDiv}>

                    <div className={styles.signatureBox}>


                        <p>Prepared By</p>
                    </div>
                    <div className={styles.signatureBox}>

                        <p>Approved By</p>
                    </div>
                </div>



            </div>


        </>

                                    
    )


})
export default ViewOrderPdfComp