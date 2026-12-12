import styles from "../components/styles/RportsComp.module.css"
import DatePicker from "react-datepicker"
import { useState } from "react"
import { getReportByDate } from "../api/reportsApi"
import type{ ReportItemSales } from "../utils/type"



function RportsComp() {

    const [startDate, setStartDate] = useState<Date | null>(null)
    const [endDate, setEndtDate] = useState<Date | null>(null)
    const [errorMsg, setErrorMsg] = useState<String | "">("")
    const [searchedData, setSearchedData] = useState<ReportItemSales | null>(null)


    const totalQtys = searchedData ?.itemsSales.reduce((total, item) => {
        return total + item.totalQty
    }, 0) ?? 0

    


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




    return (

        <>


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
                            <h3> Percentage </h3>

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

                        </div>

                    </>
                )}




            </div>

        </>
    )
}
export default RportsComp