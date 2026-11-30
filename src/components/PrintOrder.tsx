import { forwardRef } from "react"
import type { PrintOrderData } from "../utils/type"
import styles from "../components/styles/PrintOrder.module.css"
import logo from "../assets/images/NBLogo.png"


type PrintOrderProps = {
    printOrder: PrintOrderData | null
}

const PrintOrder = forwardRef<HTMLDivElement, PrintOrderProps>(({ printOrder }, ref) => {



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
    const hasReturns = printOrder.returnOrderResponseDTO != null
   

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

                <div className={styles.logoDiv}>

                    <img src={logo} alt="" />

                </div>

                <div className={styles.heading}>

                    <h2>Nethu Bake House</h2>
                    <p> #152/1 Main Road, Attidiya Dehiwala <br /> Contact :- 076 825 4434</p>

                </div>
                <div className={styles.orderDtlsHeading}>
                    <h3>{printOrder.orderNo}</h3>
                    <p>{formatDateTime(printOrder.orderDate)}</p>

                    <div className={styles.orderContDtlsHeading}>

                        <div className={styles.orderContDtlsHeadingleft}>
                            <p> <strong>Vehicle No:- </strong> {printOrder.vehicle.vehicleNumber}</p>
                            <p> <strong>Driver Name:- </strong> {printOrder.vehicle.driverName}</p>
                        </div>

                        <div className={styles.orderContDtlsHeadingRight}>
                            <p> <strong>Order Status:- </strong> {printOrder.status}</p>
                            <p> <strong>Shift:- </strong> {getShiftDisplay()}</p>

                        </div>
                    </div>


                </div>

                <div className={styles.itemDiv}>

                    {hasMorning && (
                        <p><strong><em>Morning Items</em></strong></p>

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



                {/* Evening table */}


                {hasEvening && (

                    <>
                        <div className={styles.itemDiv}>


                            <p><strong><em>Evening Items</em></strong></p>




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






                        </div>
                    </>
                )}

                {/* Return table */}


                {hasReturns && (

                    <>
                        <div className={styles.itemDiv}>


                            <p><strong><em>Return Items</em></strong></p>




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






                        </div>
                    </>
                )}

                <div className={styles.totalDivs}>
                    <p><strong>Morning Total (+):- </strong><span className={styles.rightDiv}>Rs. {Number(printOrder.morningTotal).toFixed(2)}</span></p>
                    <p><strong> Evening Total  (+):- </strong><span className={styles.rightDiv}>Rs. {Number(printOrder.eveningTotal).toFixed(2)}</span></p>
                    <p> <strong> Vehicle Rent  (+) :- </strong><span className={styles.rightDiv}>  Rs. {Number(printOrder.vehicleRent).toFixed(2)}</span></p>
                   
                    <div className={styles.singleLineSep}></div>
                    <p><strong> Sub Total :- <span className={styles.rightDiv}>Rs. {Number(printOrder.grandTotal).toFixed(2)}</span></strong></p>

                    <p>Return Total (-):-  <span className={styles.rightDiv}>Rs {Number(printOrder ?.returnOrderResponseDTO ?.grandRtnTotal ?? 0).toFixed(2)}</span></p>

                    <div className={styles.singleLineSep}></div>
                    <p><strong> Grand Total :- Rs.<span className={styles.rightDiv}>
                    {
                            (
                                Number(printOrder.grandTotal) -
                                Number(printOrder ?.returnOrderResponseDTO ?.grandRtnTotal ?? 0)
                            ).toFixed(2)}</span></strong></p>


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
export default PrintOrder