import styles from "../components/styles/ReturnOrderConfirmationModule.module.css"
import type { ReturnOrderConfirmationModuleProps } from "../utils/type"
import rtnImg from "../assets/images/rtnimg.png"

function ReturnOrderConfirmationModule({ openModel, isClose, rtnOrder, isLoading }: ReturnOrderConfirmationModuleProps) {

    if (!openModel) return null



    return (

        <>

            <div className={styles.overlayDiv}>

                <div className={styles.model}>

                    <div className={styles.modelHeader}>

                        {isLoading ? (<h1>Please Wait Items Bieng Returning </h1>) : (<h1>Items Returned Sucessfully</h1>)}


                    </div>

                    <div className={styles.modelBody}>

                        <div className={styles.modelBodyleft}>

                            <div className={styles.rtnConfmModelTbl}>
                                <div className={styles.rtnConfmModelTblHd}>
                                    <table>
                                        <thead>
                                            <tr>
                                                <th>#</th>
                                                <th>Item</th>
                                                <th>Qty</th>
                                                <th>Value</th>
                                            </tr>
                                        </thead>
                                    </table>

                                </div>
                                <div className={styles.rtnConfmModelTblBd}>

                                    {rtnOrder.returnItemsResponseDTOS.length > 0 && (

                                        <>
                                            <table>
                                                <tbody>
                                                    {rtnOrder.returnItemsResponseDTOS.map((rtnItm, index) => (
                                                        <tr key={rtnItm.itemId}>
                                                            <td>
                                                                {index + 1}
                                                            </td>
                                                            <td>
                                                                {rtnItm.itemName} <br />
                                                                @Rs {Number(rtnItm.price).toFixed(2)}

                                                            </td>
                                                            <td>
                                                                {rtnItm.returnQty}
                                                            </td>
                                                            <td>
                                                                Rs. {Number(rtnItm.lineTotal).toFixed(2)}
                                                            </td>

                                                        </tr>

                                                    ))}

                                                </tbody>
                                            </table>

                                        </>

                                    )
                                    }


                                </div>

                            </div>
                            <h3>Total Return Qty. {rtnOrder ?.totalRtnQty}</h3>
                            <h3>Total Return Value Rs. {Number(rtnOrder ?.grandRtnTotal).toFixed(2)}</h3>


                        </div>
                        <div className={styles.modelBodyright}>
                            <img src={rtnImg} alt="" />

                        </div>

                    </div>

                    <div className={styles.modelFooter}>

                        <button onClick={isClose} className={styles.ClsBtn}>Close</button>

                    </div>




                </div>



            </div>




        </>

    )



}
export default ReturnOrderConfirmationModule