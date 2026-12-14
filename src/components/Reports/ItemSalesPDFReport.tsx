import { forwardRef } from "react"
import type { ReportItemSales } from "../../utils/type"
import styles from "../styles/ItemSalesPDFReport.module.css"
import logo from "../../assets/images/NBLogo.png"
import { PieChart, Pie, Tooltip, Legend, Cell } from "recharts"



type searchedOrderProps = {
    dataToReport: ReportItemSales | null
    chartData: { name: string; totalQty: number }[]
}

const ItemSalesPDFReport = forwardRef<HTMLDivElement, searchedOrderProps>(({ dataToReport, chartData }, ref) => {


    if (!dataToReport) {

        return <div ref={ref} className={styles.reportMainDiv}></div>
    }
    const totalQtys = dataToReport ?.itemsSales.reduce((total, item) => {
        return total + item.totalQty
    }, 0) ?? 0



    return (
        <>
            <div ref={ref} className={styles.reportMainDiv}>


                <div className={styles.Rptheading}>
                    <div className={styles.headingtext}>

                        <h1>Nethu Bake House</h1>
                        <small> #152/1 Main Road, Attidiya Dehiwala <br /> Contact :- 076 825 4434</small>

                    </div>

                    <div className={styles.logoDiv}>

                        <img src={logo} alt="" />

                    </div>



                </div>

                <div className={styles.rptContnt}>

                    <h1>Total Items Sold Report</h1>

                    <div className={styles.rptContItmTblDiv}>

                        <div className={styles.rptContItmTblDivHead}>
                            <h3>Showing Results From {dataToReport ?.rsltsFrom} To {dataToReport ?.rsltsTo}</h3>
                            <h3>Total Items Sold :- {totalQtys} </h3>

                        </div>



                    </div>
                    {dataToReport.itemsSales != null && (
                        <>
                            <div className={styles.rptContItmTblDivHd}>

                                <table>
                                    <thead>
                                        <tr>
                                            <th>#</th>
                                            <th>Item Name</th>
                                            <th>Quantity</th>
                                            <th>Percentage %</th>
                                        </tr>
                                    </thead>

                                    <tbody>
                                        {[...dataToReport.itemsSales]
                                            .sort((a, b) => b.totalQty - a.totalQty)
                                            .map((item, index) =>

                                                <tr key={item.itemId}>

                                                    <td >{String(index + 1).padStart(2, "0")}</td>

                                                    <td>{item.itemName}</td>
                                                    <td>{String(item.totalQty).padStart(2, "0")}</td>

                                                    <td>
                                                        {totalQtys > 0
                                                            ? ((item.totalQty / totalQtys) * 100).toFixed(0) + "%"
                                                            : "0.00%"
                                                        }
                                                    </td>

                                                </tr>
                                            )}
                                    </tbody>
                                </table>

                            </div>
                        </>
                    )}


                </div>
                <div className={`${styles.rptchartDiv} ${styles.pageBreak}`}>
                    <PieChart width={650} height={350}>
                        <Pie
                            data={chartData}
                            dataKey="totalQty"
                            nameKey="name"
                            cx="50%"
                            cy="50%"
                            innerRadius={60}
                            outerRadius={110}

                            label={({ name, percent }) =>
                                `${name}: ${((percent ?? 0) * 100).toFixed(1)}%`
                            }
                            labelLine={{ stroke: "#333" }}
                        >

                            {chartData.map((_, index) => (
                                <Cell
                                    key={`cell-${index}`}
                                    fill={[
                                        "#0088FE",
                                        "#00C49F",
                                        "#FFBB28",
                                        "#FF8042",
                                        "#A28BFF",
                                        "#8884D8"
                                    ][index % 6]}
                                />
                            ))}

                        </Pie>

                        <Tooltip />
                        <Legend />
                    </PieChart>

                </div>
            </div>

        </>
    )
})
export default ItemSalesPDFReport