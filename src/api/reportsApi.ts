import api from "./axiosInstance"


export const getReportByDate = async (startDate: string, endDate: string) => {

    return await api.get("/api/ReportControler/getItemSalesOrder", {

        // here params is a property of the Axios configuration object.
        // It tells Axios to append the provided values as query parameters to the URL.
        params: {
            startDate,
            endDate
        }
    })

}