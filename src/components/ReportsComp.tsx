import styles from "../components/styles/ReportsComp.module.css"
import DatePicker from "react-datepicker"
import { useState, useRef } from "react"
import { getReportByDate } from "../api/reportsApi"
import type{ ReportItemSales } from "../utils/type"
import { PieChart, Pie, Tooltip, Legend, ResponsiveContainer } from "recharts"
import PDFComp from "./Reports/ItemSalesPDFReport"
import html2pdf from "html2pdf.js";



function ReportsComp() {

    const [startDate, setStartDate] = useState<Date | null>(null)
    const [endDate, setEndtDate] = useState<Date | null>(null)
    const [errorMsg, setErrorMsg] = useState<String | "">("")
    const [searchedData, setSearchedData] = useState<ReportItemSales | null>(null)
   
    const totalQtys = searchedData ?.itemsSales.reduce((total, item) => {
        return total + item.totalQty
    }, 0) ?? 0

    const chartData = (() => {

        if (!searchedData)
            return []

        const sortedItem = [...searchedData ?.itemsSales]
            .sort((a, b) => b.totalQty - a.totalQty)

        const topFive = sortedItem.slice(0, 5)

        const otherItem = sortedItem.slice(5)

        const dataToChrt = topFive.map(item => ({
            name: item.itemName,
            totalQty: item.totalQty
        }))


        const otherItemQty = otherItem.reduce((total, item) =>
            total + item.totalQty, 0)


        if (otherItemQty > 0) {
            dataToChrt.push({
                name: "Others",
                totalQty: otherItemQty
            })
        }

        return dataToChrt
    })()

    console.log("chart data to ", chartData)


    const handleSearch = async () => {


        if (!startDate || !endDate) {

            setErrorMsg("Please Select a Date First")
            return

        }
        setErrorMsg("")

        try {

            const formatDate = (date: Date) => {

                const fullYear = date.getFullYear();
                const month = String(date.getMonth() + 1).padStart(2, "0")
                const day = String(date.getDate()).padStart(2, "0")

                return `${fullYear}-${month}-${day}`

            }

            const start = formatDate(startDate)
            const end = formatDate(endDate)

            const response = await getReportByDate(start, end)

            if (!response.data || response.data.itemsSales.length === 0) {

                setErrorMsg("No Record Available")
                setSearchedData(null)
                return

            }

            setSearchedData(response.data)


            console.log(`sarting date send to backend ${start}`)
            console.log(`Ending date send to backend ${end}`)

            console.log("what recived from backend", response.data)

        }
        catch (error) {

            console.error("Error Fetching Data Please Try Again", error)
            setErrorMsg(`Error Fetching Data Please Try Again Later ${error}`)

        }




    }

    const pdfRef = useRef<HTMLDivElement>(null)

    const handleDwnLdPf = async () => {

        if (!searchedData || !pdfRef.current) {
            alert("You've Not selected the date range")
            return

        }

        

        const element = pdfRef.current
        const previousStyles = {
            position: element.style.position,
            left: element.style.left,
            top: element.style.top,
            display: element.style.display
        }

        // Temporarily bring PDF into view
        element.style.position = "relative"
        element.style.left = "0"
        element.style.top = "0"
        element.style.zIndex="-10"
       
        element.style.display = "block"

        await new Promise(resolve => setTimeout(resolve, 500))

        const options = {
            filename: `Item-Sales-Report-From ${searchedData.rsltsFrom} To ${searchedData.rsltsTo}`,

            image: { type: "jpeg" as const, quality: 1 },
            html2canvas: { scale: 3, useCORS: true },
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

            await html2pdf().from(element).set(options).save();

        }
        catch (error) {
            console.error("PDF generation failed:", error);
            alert("Unable to generate PDF");
        }

        finally {// Restore original styles
            element.style.position = previousStyles.position
            element.style.left = previousStyles.left
            element.style.top = previousStyles.top
            element.style.display = previousStyles.display
           
           
        }
    }




    return (

        <>

            <PDFComp ref={pdfRef} dataToReport={searchedData} chartData={chartData} />

            
            <div className={styles.reportsHeader}>
                <button className={styles.HdBtn}>Sale By Item </button>
                <button className={styles.HdBtn}>Sale By Vehicle </button>
                <button className={styles.HdBtn}>Sale of the Month </button>
                <button className={styles.HdBtn}>Pending Payments </button>
                <button className={styles.HdBtn}>Total Expenses</button>

            </div>

            <div className={styles.SaleItemCont}>
                <div className={styles.calendarDiv}>
                    <h3>Select a Date</h3>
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
                        <button className={styles.searchBtn} onClick={handleSearch}>Search</button>

                    </div>

                    {errorMsg && (
                        <>
                            <div className={styles.errorMsgDiv}>
                                <p><strong>{errorMsg}</strong></p>

                            </div>

                        </>

                    )



                    }


                </div>

                {searchedData && (
                    <>
                        <div className={styles.tableDiv}>

                            <h3>Sale Of Items  </h3>
                            <h4>From {searchedData ?.rsltsFrom} To {searchedData ?.rsltsTo}</h4>

                            <div className={styles.itemsTable}>

                                <div className={styles.itemSaleDivHd}>

                                    <table>

                                        <thead>
                                            <tr>
                                                <th>#</th>
                                                <th>Item Name</th>
                                                <th>Qty.</th>

                                            </tr>
                                        </thead>

                                    </table>

                                </div>

                                <div className={styles.itemSaleDivBd}>

                                    <table>
                                        <tbody>

                                            {[...searchedData.itemsSales]
                                                .sort((a, b) => b.totalQty - a.totalQty)
                                                .map((item, index) =>

                                                    <tr key={index}>
                                                        <td>{index + 1}</td>
                                                        <td>{item.itemName}</td>
                                                        <td>{item.totalQty}</td>

                                                    </tr>
                                                )

                                            }

                                        </tbody>
                                    </table>





                                </div>

                            </div>


                        </div>
                        <div className={styles.chartDiv}>
                            <h3> Percentage Of Total Items Sold </h3>

                            <div className={styles.chartDivContent}>

                                <div className={styles.chartMainTable}>

                                    <div className={styles.chtMnTbHd}>

                                        <table>
                                            <thead>
                                                <tr>
                                                    <th>Item Name</th>
                                                    <th>Percentage</th>
                                                </tr>
                                            </thead>
                                        </table>

                                    </div>

                                    <div className={styles.chtMnTbBd}>

                                        <table>
                                            <tbody>
                                                {
                                                    [...searchedData.itemsSales]
                                                        .sort((a, b) => b.totalQty - a.totalQty)
                                                        .map((item) =>

                                                            <tr key={item.itemId}>

                                                                <td>{item.itemName}</td>

                                                                <td>
                                                                    {totalQtys > 0
                                                                        ? ((item.totalQty / totalQtys) * 100).toFixed(0) + "%"
                                                                        : "0.00%"
                                                                    }
                                                                </td>

                                                            </tr>
                                                        )
                                                }
                                            </tbody>
                                        </table>

                                    </div>



                                </div>

                                <div className={styles.donughtChtSide}>
                                    <h4>Total Items Sold :- {totalQtys}</h4>

                                    <ResponsiveContainer width={460} height={350}>

                                        <PieChart>

                                            <Pie

                                                data={chartData}
                                                dataKey="totalQty"
                                                nameKey="name"
                                                cx="50%"
                                                cy="50%"
                                                innerRadius={50}
                                                outerRadius={90}
                                                label={({ name, percent }) =>
                                                    `${name}: ${((percent ?? 0) * 100).toFixed(1)}%`
                                                }
                                            />



                                            <Tooltip />
                                            <Legend />
                                        </PieChart>

                                    </ResponsiveContainer>

                                </div>

                            </div>

                            <div className={styles.reportBtnPnl}>

                                <button className={styles.dwnloadBtn} onClick={handleDwnLdPf}> Download Report</button>

                            </div>







                        </div>

                    </>
                )}




            </div>

        </>
    )
}
export default ReportsComp