import styles from "../components/styles/ViewOrdersComponent.module.css"
import DatePicker from "react-datepicker"
import "react-datepicker/dist/react-datepicker.css"
import { useState, useRef } from "react"
import { getOrderByDate } from "../api/orderApi"
import type { OrderResponseDto } from "../utils/type"
import PrintOrder from "../components/PrintOrder"
import ViewPdf from "../components/ViewOrderPdfComp"
import { useReactToPrint } from "react-to-print"
import html2pdf from "html2pdf.js";
import JSzip from "jszip"

function ViewOrdersComponent() {

    const [startDate, setStartDate] = useState<Date | null>(null)
    const [endDate, setEndtDate] = useState<Date | null>(null)
    const [searchedOrder, setSearchedOrder] = useState<OrderResponseDto[]>([])
    const [selectedOrder, setSelectedOrder] = useState<OrderResponseDto | null>(null)

    const [pdfBlkGenerating, setPdfBlkGenerating] = useState(false)
    const printRef = useRef<HTMLDivElement>(null)
    const pdfRef = useRef<HTMLDivElement>(null)

    const blkPdf = useRef<HTMLDivElement>(null)


    const searchOrders = async () => {

        if (!startDate || !endDate) {
            alert("Please select start date and end date")
            return
        }

        try {

            const formatDate = (date: Date) => {

                const year = date.getFullYear()
                const month = String(date.getMonth() + 1).padStart(2, "0")
                const day = String(date.getDate()).padStart(2, "0")

                return `${year}-${month}-${day}`
            }

            const start = formatDate(startDate)
            const end = formatDate(endDate)

            console.log("Start date:", start)
            console.log("End date:", end)

            const response = await getOrderByDate(
                start,
                end
            )

            console.log("serched Order", response.data)

            setSearchedOrder(response.data)
            setSelectedOrder(null)

        } catch (error) {

            console.error("Error getting orders:", error)

        }
    }

    const handlePrint = useReactToPrint({

        contentRef: printRef,
        documentTitle: selectedOrder
            ? `Nethu-Bake-House-${selectedOrder.orderNo}`
            : "Invoice"
    })

    const handleDownloadPdf = async () => {
        if (!selectedOrder || !pdfRef.current) {
            alert("Please select an order first");
            return;
        }

        const element = pdfRef.current;
        element.style.display = "block";

        const options = {
            margin: 0,
            filename: `Nethu-Bake-House-${selectedOrder.orderNo}.pdf`,
            image: {
                type: "jpeg" as const,
                quality: 1
            },
            html2canvas: {
                scale: 2,
                useCORS: true,
                backgroundColor: "#ffffff"
            },
            jsPDF: {
                unit: "mm",
                format: "a4",
                orientation: "portrait" as const
            },
            pagebreak: {
                mode: ["css", "legacy"]
            }
        };

        try {

            await html2pdf()
                .set(options)
                .from(element)
                .save();
            element.style.display = "none";


        } catch (error) {
            console.error("PDF generation failed:", error);
            alert("Unable to generate PDF");
        }
    };

    const handleDownloadallPdf = async () => {

        if (searchedOrder.length === 0) {

            alert("No Searched order available to return")
            return

        }

        if (!blkPdf.current) {
            alert("PDF Container not available")

            return
        }

        setPdfBlkGenerating(true)

        const zip = new JSzip()

        const pdfContainers = blkPdf.current.querySelectorAll<HTMLElement>("[data-monthly-pdf]")

        const options = {
            margin: 0,
            image: {
                type: "jpeg" as const,
                quality: 2
            },
            html2canvas: {
                scale: 2,
                useCORS: true,
                backgroundColor: "#ffffff"
            },
            jsPDF: {
                unit: "mm",
                format: "a4",
                orientation: "portrait" as const
            },
            pagebreak: {
                mode: ["css", "legacy"]
            }
        }

        try {

            for (let i = 0; i < pdfContainers.length; i++) {

                const container = pdfContainers[i]
                const element = container.firstElementChild as HTMLElement | null

                if (!element) continue

                // Temporarily display the PDF component to create

                const previousDisplay = element.style.display

                element.style.display = "block"

                try {

                    const pdfBlob = await html2pdf()
                        .set(options)
                        .from(element)
                        .outputPdf("blob")

                    const orderNo = searchedOrder[i].orderNo
                    zip.file(`${orderNo}.pdf`, pdfBlob)

                    console.log(`Generated PDF: ${orderNo}`)


                }

                finally {
                    element.style.display = previousDisplay
                }



            }

            // here making zip archive file which contain pdf files  
            const zipBlob = await zip.generateAsync({
                type: "blob"
            })

            // here creating temporory url object linking to zip file generated 

            const downloadUrl = URL.createObjectURL(zipBlob)

            const link = document.createElement("a")

            link.href = downloadUrl

            //this creating file name 

            link.download = "Nethu-BakeHouse-BulkPDF.zip"

            // automaticallyclick
            link.click()

            setTimeout(() => {
                URL.revokeObjectURL(downloadUrl)
            }, 1000)



        }
        catch (error) {

            console.error("bulk pdf generation failed", error)

            alert("unable to generate bulk pdf")

        }

        finally {

            setPdfBlkGenerating(false)
            console.log("zip generated sucessfullty")

        }


    }


    return (
        <>

            <PrintOrder ref={printRef} printOrder={selectedOrder} />
            <ViewPdf ref={pdfRef} printOrder={selectedOrder} />




            <div ref={blkPdf}
                style={{
                    position: "absolute",
                    left: "-100000px",
                    top: 0,
                    width: "210mm"
                }}>

                {
                    searchedOrder.map(order => (

                        <div key={order.id} data-monthly-pdf>

                            <ViewPdf printOrder={order} />

                        </div>

                    ))
                }




            </div>

            <div className={styles.mainDiv}>

                {pdfBlkGenerating && (<>

                    <div className={styles.pdfgrenMdl}>
                        <h1>Please Wait We Are Generatng Your File  </h1>

                        <div className={styles.spinner}></div>

                        <h2>Your Download Will Available Soon</h2>
                    </div>

                </>)

                }


                <div className={styles.orderSelectDiv}>

                    <div className={styles.searchDate}>

                        <DatePicker

                            className={styles.datePicker}
                            calendarClassName={styles.calendar}
                            selectsRange
                            startDate={startDate}
                            endDate={endDate}
                            onChange={(dates) => {

                                const [start, end] = dates
                                setStartDate(start)
                                setEndtDate(end)
                            }}

                            dateFormat="yyyy-MM-dd"
                            placeholderText="Select Date Range"


                        />
                        <button className={styles.searchBtn} onClick={searchOrders}>Search</button>

                    </div>


                    {searchedOrder.length != 0 && (

                        <>
                            <div>
                                <h3>Select the Vehicle </h3>
                            </div>

                            <div className={styles.selectedorders}>
                                {searchedOrder.map((order => (

                                    <button className={styles.vehicleBtn} key={order.id}
                                        onClick={() => setSelectedOrder(order)}>
                                        {order.vehicle.vehicleNumber}-{order.vehicle.driverName}
                                    </button>
                                )))}



                            </div>
                        </>
                    )
                    }



                </div>
                <div className={styles.orderDetailDiv}>

                    {selectedOrder && (
                        <>

                            <div className={styles.orderdeatlshearder}>
                                <div className={styles.orderInfo}>
                                    <p>Order No :- {selectedOrder.orderNo}</p>
                                    <p>Vehicle :- {selectedOrder.vehicle.vehicleNumber}</p>
                                    <p>Driver :- {selectedOrder.vehicle.driverName}</p>
                                    <p>Date :- {selectedOrder.orderDate.split("T")[0]}</p>

                                </div>

                                <div className={styles.orderTotals}>

                                    <p>Morning Total :-  Rs.{Number(selectedOrder.morningTotal).toFixed(2)}</p>
                                    <p>Evening Total :-  Rs. {Number(selectedOrder.eveningTotal).toFixed(2)}</p>
                                    {Number(selectedOrder.vehicleRent) > 0 && (
                                        <p>
                                            Vehicle Rent :- Rs. {Number(selectedOrder.vehicleRent).toFixed(2)}
                                        </p>
                                    )}

                                    <p>Sub Total :-  Rs {Number(selectedOrder.grandTotal).toFixed(2)}</p>

                                    {selectedOrder.returnOrderResponseDTO ?
                                        (<p>Return Total :-  Rs {Number(selectedOrder ?.returnOrderResponseDTO ?.grandRtnTotal).toFixed(2)}</p>)
                                        : (<p>Return Total :-  Rs {Number(0).toFixed(2)}</p>)
                                    }

                                    <p>Grand Total :-  Rs {(
                                        Number(selectedOrder.grandTotal) -
                                        Number(selectedOrder.returnOrderResponseDTO ?.grandRtnTotal ?? 0)).toFixed(2)

                                    }</p>

                                </div>
                            </div>
                            <div className={styles.itemsDiv}>

                                <div className={styles.morningDiv}>
                                    <h4>Morning Items</h4>
                                    {selectedOrder.morningItemsResponseDto && (
                                        <table className={styles.itemTable}>
                                            <thead>
                                                <tr>
                                                    <th>#</th>
                                                    <th>Item Name</th>
                                                    <th>Unit Price</th>
                                                    <th>Qty</th>
                                                    <th>Total</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {selectedOrder.morningItemsResponseDto.map((item, index) => (



                                                    <tr key={item.itemId}>
                                                        <td>{index + 1}</td>
                                                        <td>{item.itemName}</td>
                                                        <td> @ Rs. {Number(item.unitPrice).toFixed(2)}</td>

                                                        <td>{item.qty}</td>
                                                        <td>{Number(item.lineTotal).toFixed(2)}</td>
                                                    </tr>


                                                ))}
                                            </tbody>
                                        </table>

                                    )}

                                </div>
                                <div className={styles.eveningDiv}>
                                    <h4>Evening Items</h4>

                                    {selectedOrder.eveningItemsResponseDto && (
                                        <table className={styles.itemTable}>
                                            <thead>
                                                <tr>
                                                    <th>#</th>
                                                    <th>Item Name</th>
                                                    <th>Unit Price</th>
                                                    <th>Qty</th>
                                                    <th>Total</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {selectedOrder.eveningItemsResponseDto.map((item, index) => (



                                                    <tr key={item.itemId}>
                                                        <td>{index + 1}</td>
                                                        <td>{item.itemName}</td>
                                                        <td> @ Rs. {Number(item.unitPrice).toFixed(2)}</td>

                                                        <td>{item.qty}</td>
                                                        <td>{Number(item.lineTotal).toFixed(2)}</td>
                                                    </tr>


                                                ))}

                                            </tbody>
                                        </table>

                                    )}

                                </div>


                                <div className={styles.returnDiv}>
                                    <h4>Return Items</h4>


                                    <table className={styles.itemTable}>
                                        <thead>
                                            <tr>
                                                <th>#</th>
                                                <th>Item Name</th>
                                                <th>Unit Price</th>
                                                <th>Qty</th>
                                                <th>Total</th>
                                            </tr>
                                        </thead>
                                        <tbody>

                                            {selectedOrder.returnOrderResponseDTO ?.returnItemsResponseDTOS &&
                                                selectedOrder.returnOrderResponseDTO.returnItemsResponseDTOS.length > 0 ? (

                                                    selectedOrder.returnOrderResponseDTO.returnItemsResponseDTOS.map((item, index) => (

                                                        <tr key={index}>
                                                            <td>{index + 1}</td>
                                                            <td>{item.itemName}</td>
                                                            <td>@ Rs. {Number(item.price).toFixed(2)}</td>
                                                            <td>{item.returnQty}</td>
                                                            <td>{Number(item.lineTotal).toFixed(2)}</td>
                                                        </tr>

                                                    ))

                                                ) : (<>
                                                    <tr></tr><tr></tr><tr></tr><tr></tr><tr></tr><tr></tr>
                                                    <tr>
                                                        <td colSpan={5}><h3>No Return Items For This Order</h3></td>
                                                    </tr>

                                                </>)}




                                        </tbody>
                                    </table>

                                </div>






                            </div>
                            <div className={styles.buttonPannel}>

                                <button onClick={handlePrint}>Print Order</button>
                                <button onClick={handleDownloadallPdf} disabled={pdfBlkGenerating}>Download All</button>
                                <button onClick={handleDownloadPdf}>Download PDF</button>

                            </div>

                        </>
                    )}

                </div>

            </div>
        </>
    )

}
export default ViewOrdersComponent