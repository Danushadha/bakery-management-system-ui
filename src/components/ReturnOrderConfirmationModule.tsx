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
                            <h3>Total Return Qty. {rtnOrder ?.totalReturnQty}</h3>    
                            <h3>Total Return Value Rs. {Number(rtnOrder ?.grandReturnTotal).toFixed(2)}</h3>


                        </div>
                        <div className={styles.modelBodyright}>
                           <img src= {rtnImg} alt=""/>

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